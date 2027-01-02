const { createTester } = require('../test-utils');
const rule = require('../rules/floating-surface');
const file = 'src/primitives/parts/new-bar.tsx';
const player = 'src/components/read-aloud-player.tsx';
const imports = `import {View,Pressable,StyleSheet} from 'react-native'; import {GlassSurface as Glass} from '@/primitives/glass-surface'; import {Button} from '@/primitives/button'; import {PageFrame} from '@/primitives/page-frame'; import {Group} from '@/primitives/group';`;
const withCode = (code, filename=file) => ({code:imports+code,filename});
const bad = (code, filename=file) => ({...withCode(code,filename),errors:1});

createTester().run('floating-surface',rule,{
  valid:[
    withCode(`export function ReadAloudPlayer({active}) { return active ? <Glass variant="panel"><Button/></Glass> : null; }`,player),
    withCode(`export function ReadAloudPlayer(){const panel=<Glass><Button/></Glass>; return panel;}`,player),
    withCode(`export function ReadAloudPlayer(){ return <View style={{position:'absolute'}}><Glass><Button/></Glass></View>; }`,player),
    withCode(`export const A=()=> <View style={{position:'absolute',backgroundColor:'white'}} pointerEvents="none"/>;`),
    withCode(`export const A=()=> <View style={StyleSheet.absoluteFill}><Pressable accessibilityLabel="verse"/></View>;`),
    withCode(`import {Modal} from 'react-native';export const A=()=> <Modal style={{position:'absolute',backgroundColor:'white'}}><Button/></Modal>;`),
    withCode(`export const A=()=> <View style={{position:'absolute'}}><Button/></View>;`),
    withCode(`export const A=()=> <PageFrame footer={<Button/>}/>;`),
    withCode(`import {FloatingMapButton as Map} from '@/components/floating-map-button'; export const A=()=> <PageFrame floatingTabAction={<Map/>}/>;`),
    withCode(`import {TopBar as Bar} from '@/components/top-bar'; export const A=()=> <PageFrame photoBar={<Bar onPhoto/>}/>;`),
    withCode(`import {useLargeText} from '@/primitives/parts/use-large-text'; export function A(){const large=useLargeText(); return <Glass readableTint={large}><Button/></Glass>;}`),
    withCode(`export const A=()=> <Glass readableTint={false}/>;`),
    withCode(`import {Sheet} from '@/primitives/sheet'; export const A=()=> <Sheet size="tall" material="solid"><Group><Button/></Group></Sheet>;`),
    withCode(`import {GlassSurface} from '../glass-surface'; export function A(){return <GlassSurface><Button/></GlassSurface>;}`),
    withCode(`export const A=()=> <PageFrame floatingFooter={<View pointerEvents="box-none"><Glass><Button/></Glass></View>}/>;`),
    withCode(`/** @floatingSurface */ export const A=()=> <Glass><Button/></Glass>;`),
    withCode(`import {useLargeText} from './parts/use-large-text'; function withSurface(content,finish,props,large){if(props.embedded)return content;return <Glass readableTint={large}>{content}</Glass>;} export function GuidePanel(props){const large=useLargeText();return withSurface(<Button/>,null,props,large);}`, 'src/primitives/guide-panel.tsx'),
  ],
  invalid:[
    bad(`export function ReadAloudPlayer(){return <Group><Button/></Group>;}`,player),
    bad(`export function ReadAloudPlayer({active}){return active?<Glass/>:<Group><Button/></Group>;}`,player),
    bad(`function GlassSurface(){return <Group/>} export function ReadAloudPlayer(){return <GlassSurface/>;}`,player),
    bad(`export function ReadAloudPlayer(){return <View style={{backgroundColor:'white'}}><Glass/></View>;}`,player),
    bad(`export const A=()=> <Glass readableTint><Button/></Glass>;`),
    bad(`export const A=()=> <Glass readableTint={true}/>;`),
    bad(`export function A(){const large=true;return <Glass readableTint={large}/>;}`),
    bad(`export const A=()=> <View style={{position:'fixed',backgroundColor:'white'}}><Button/></View>;`),
    bad(`const styles=StyleSheet.create({bar:{position:'absolute'},paint:{backgroundColor:'white'}});export const A=()=> <View style={[styles.bar,styles.paint]}><Pressable onPress={()=>{}}/></View>;`),
    bad(`const position='absolute';export const A=({floating})=> <View style={{position:floating?position:'relative',backgroundColor:'white'}}><Button/></View>;`),
    bad(`const paint={backgroundColor:'white'};const styles=StyleSheet.create({bar:{position:'absolute',...paint}});export const A=()=> <View style={styles.bar}><Button/></View>;`),
    bad(`export const A=()=> <View style={StyleSheet.absoluteFill}><Group><Button/></Group></View>;`),
    bad(`export const A=()=> <View pointerEvents="none" style={{position:'absolute',backgroundColor:'white'}}><Button/></View>;`),
    bad(`export const A=()=> <PageFrame floatingTabAction={<Button/>}/>;`),
    bad(`import {FloatingMapButton} from './lookalike';export const A=()=> <PageFrame floatingTabAction={<FloatingMapButton/>}/>;`),
    bad(`import {FloatingMapButton} from '@/components/floating-map-button';export const A=()=> <PageFrame floatingFooter={<FloatingMapButton/>}/>;`),
    bad(`export const A=()=> <PageFrame floatingFooter={<View style={{backgroundColor:'white'}}><Glass/></View>}/>;`),
    bad(`export const A=()=> <PageFrame floatingFooter={unknown}/>;`),
    bad(`/** @floatingSurface */ export const A=()=> <Group><Button/></Group>;`),
    bad(`import {Box} from '@/primitives/parts/box';export const A=()=> <Box corner="bottomRight" background="group"><Button/></Box>;`),
  ],
});

test('registered as a blocking error in the actual lint config and CI check command',()=>{
  const config=require('../../eslint.config.js');
  const plugin=require('../index');
  expect(plugin.rules['floating-surface']).toBe(rule);
  expect(config.some(entry=>entry.rules?.['contract/floating-surface']==='error')).toBe(true);
  expect(require('../../package.json').scripts.check).toContain('npm run lint');
  expect(require('../../package.json').scripts.lint).toContain('--no-inline-config');
});
