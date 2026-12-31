import { FeastCard } from '@/components/feast-card';
import { MonthBreak } from '@/components/month-break';
import { TimelineRow } from '@/components/timeline-row';
import { Box } from '@/primitives/parts/box';
import { ThemeScope } from '@/theme/use-theme';

import { maryPhoto, thumbPhoto } from '../images';

export function TimelineSection() {
  return (
    <ThemeScope mode="dark">
      <Box background="page" padX="s16" padY="s16">
        <TimelineRow weekday="T4" day={30} today label="Thứ Tư 30, Trong tuần Bát Nhật Giáng Sinh" chevron
          title="Trong tuần Bát Nhật Giáng Sinh" subtitle="Áo lễ trắng" thumb={thumbPhoto} onPress={() => undefined} />
        <TimelineRow weekday="T5" day={31} label="Thứ Năm 31" title="Trong tuần Bát Nhật Giáng Sinh"
          subtitle="Thánh Silvester I, áo lễ trắng" onPress={() => undefined} />
        <MonthBreak title="Tháng 1, 2027" />
        <TimelineRow weekday="T6" day={1} label="Thứ Sáu 1">
          <FeastCard source={maryPhoto} title="Thánh Maria, Mẹ Thiên Chúa" subtitle="Lễ trọng, áo lễ trắng"
            label="Thánh Maria, Mẹ Thiên Chúa" onPress={() => undefined} />
        </TimelineRow>
        <TimelineRow weekday="T7" day={2} label="Thứ Bảy 2" missingText="Chưa có dữ liệu" last />
      </Box>
    </ThemeScope>
  );
}
