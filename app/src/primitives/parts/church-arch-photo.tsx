import Svg, { ClipPath, Defs, Image, Path } from 'react-native-svg';
import { Image as PhotoImage } from 'expo-image';
import { StyleSheet, View } from 'react-native';

// Exact, owner-approved C4 geometry (173 × 236). Keep the original textured frame.
import C4 from "../../../assets/photos/approved-c4/geometry.json";
export function ChurchArchPhoto({ photo, label, decorative }: { photo: number; label: string; decorative?: boolean }) {
  return <View accessible={!decorative} accessibilityRole={decorative ? undefined : "image"} accessibilityLabel={decorative ? undefined : label}
    accessibilityElementsHidden={decorative} importantForAccessibility={decorative ? "no-hide-descendants" : "auto"} style={styles.frame}>
    <Svg width="100%" height="100%" viewBox="0 0 173 236" accessible={false}>
      <Defs><ClipPath id="church-arch"><Path d={C4.photoPath} /></ClipPath></Defs>
      <Image href={photo} width={C4.size[0]} height={C4.size[1]} preserveAspectRatio={C4.photoFit} clipPath="url(#church-arch)" />
    </Svg>
    <PhotoImage source={require('../../../assets/photos/approved-c4/frame.png')} contentFit="contain"
      style={StyleSheet.absoluteFill} accessible={false} />
  </View>;
}
const styles = StyleSheet.create({ frame: { width: '100%', aspectRatio: C4.size[0] / C4.size[1] } });
