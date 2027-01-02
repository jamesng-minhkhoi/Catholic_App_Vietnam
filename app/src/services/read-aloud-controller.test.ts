import { expect, jest, test } from '@jest/globals';
import { ReadAloudController, type SpeechDriver, type SpeechState } from './read-aloud-controller';

const units = [{ label: 'a', text: 'first' }, { label: 'b', text: 'second' }];
function fake() {
  const callbacks: { done: () => void; failed: () => void }[] = [];
  let interrupt: (reason?: string) => void = () => {};
  const driver: SpeechDriver = {
    voice: jest.fn(async () => 'offline-vi'),
    monitor: jest.fn<SpeechDriver['monitor']>(async listener => { interrupt = listener; return true; }),
    speak: jest.fn<SpeechDriver['speak']>((_text, _voice, _rate, done, failed) => { callbacks.push({ done, failed }); }),
    stop: jest.fn(async () => {}),
  };
  const controller = new ReadAloudController(driver);
  let state: SpeechState = { phase: 'idle', index: 0 };
  controller.subscribe(next => { state = next; });
  return { controller, driver, callbacks, state: () => state, interrupt: (reason: string) => interrupt(reason) };
}

test('starts only selected voice, advances one verse at a time and stops at end', async () => {
  const f = fake();
  await f.controller.start(units, 1);
  expect(f.driver.speak).toHaveBeenCalledWith('first','offline-vi',1,expect.any(Function),expect.any(Function));
  f.callbacks[0].done();
  expect(f.state()).toEqual({ phase: 'playing', index: 1 });
  f.callbacks[0].done(); // duplicate completion cannot start another utterance
  expect(f.driver.speak).toHaveBeenCalledTimes(2);
  f.callbacks[1].done();
  expect(f.state().phase).toBe('idle');
});
test('pause and interruption preserve place; resume restarts same verse', async () => {
  const f = fake();
  await f.controller.start(units, 1);
  f.callbacks[0].done();
  f.interrupt('audio-route');
  expect(f.state()).toEqual({ phase: 'paused', index: 1, reason: 'audio-route' });
  f.callbacks[1].done();
  expect(f.driver.speak).toHaveBeenCalledTimes(2);
  await f.controller.resume(1.25);
  expect(f.driver.speak).toHaveBeenLastCalledWith('second','offline-vi',1.25,expect.any(Function),expect.any(Function));
  f.controller.stop();
  f.callbacks[2].done();
  expect(f.state().phase).toBe('idle');
});
test('stale asynchronous voice check cannot start speech after leaving', async () => {
  const f = fake();
  let resolve!: (voice: string | null) => void;
  f.driver.voice = () => new Promise(r => { resolve = r; });
  const start = f.controller.start(units, 1);
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  f.controller.stop();
  if (resolve) resolve('offline-vi');
  await start;
  expect(f.driver.speak).not.toHaveBeenCalled();
});
test('missing voice or native safety does not speak', async () => {
  const noVoice = fake();
  noVoice.driver.voice = async () => null;
  await noVoice.controller.start(units,1);
  expect(noVoice.state().phase).toBe('noVoice');
  expect(noVoice.driver.speak).not.toHaveBeenCalled();
  const noSafety = fake();
  noSafety.driver.monitor = async () => false;
  await noSafety.controller.start(units,1);
  expect(noSafety.state().phase).toBe('noVoice');
  expect(noSafety.driver.speak).not.toHaveBeenCalled();
});
test('error retains place and explicit retry uses same rate and verse', async () => {
  const f = fake();
  await f.controller.start(units, 1, 1);
  f.callbacks[0].failed();
  expect(f.state()).toEqual({phase:'failed',index:1});
  await f.controller.resume(1.5);
  expect(f.driver.speak).toHaveBeenLastCalledWith('second','offline-vi',1.5,expect.any(Function),expect.any(Function));
});
