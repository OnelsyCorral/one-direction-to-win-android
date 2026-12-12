import { Image as ExpoImage } from 'expo-image';
import { withUniwind } from 'uniwind';

/**
 * expo-image's Image does not accept Uniwind `className`, so an image styled with
 * `className="h-24 w-24"` collapses to nothing. Re-exporting it through withUniwind gives it
 * the same className support every other component has — import Image from here, always.
 */
export const Image = withUniwind(ExpoImage);
