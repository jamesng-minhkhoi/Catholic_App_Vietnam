import { ActionPair } from '@/components/action-pair';
import { HeroContinueRow } from '@/components/hero-continue-row';
import { PhotoHeader } from '@/components/photo-header';
import { WhiteSheet } from '@/components/white-sheet';
import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { Stack } from '@/primitives/stack';

import { heroPhoto } from '../images';

export function PhotoHeaderSection() {
  return (
    <Stack>
      <PhotoHeader source={heroPhoto} label="Nhà thờ trong sương sớm" title="Trong tuần Bát Nhật Giáng Sinh"
        subtitle="Thứ Tư, 30 tháng 12" meta="Áo lễ trắng, 22 tháng 11 âm" />
      <WhiteSheet>
        <Stack gap="s12" padY="s16">
          <Button label="Đọc bài" onPress={() => undefined} />
          <ActionPair secondaryLabel="Gọi" mainLabel="Chỉ đường" />
        </Stack>
      </WhiteSheet>
      <PhotoHeader label="Không có ảnh" title="Giờ Kinh">
        <HeroContinueRow label="Kinh Sáng, cho giờ này" title="Kinh Sáng" subtitle="Cho giờ này" />
      </PhotoHeader>
      <WhiteSheet>
        <AppText>Không có ảnh</AppText>
      </WhiteSheet>
    </Stack>
  );
}
