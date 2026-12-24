// One service definition module per Image & Photo tool.
import imageConvert from "./services/image-convert.js";
import imageResize from "./services/image-resize.js";
import imageCompress from "./services/image-compress.js";
import imageCompressKb from "./services/image-compress-kb.js";
import removeBackground from "./services/remove-background.js";
import passportPhoto from "./services/passport-photo.js";
import signatureResizer from "./services/signature-resizer.js";
import cropRotate from "./services/crop-rotate.js";
import heicToJpg from "./services/heic-to-jpg.js";
import imageOcr from "./services/image-ocr.js";
import imageEnhance from "./services/image-enhance.js";
import imageWatermark from "./services/image-watermark.js";
import changeBackgroundColor from "./services/change-background-color.js";
import blurFaceCensor from "./services/blur-face-censor.js";
import imageColorPicker from "./services/image-color-picker.js";
import blackWhiteFilter from "./services/black-white-filter.js";
import invertImageColors from "./services/invert-image-colors.js";
import roundImageCorners from "./services/round-image-corners.js";
import addImageBorder from "./services/add-image-border.js";
import splitImageGrid from "./services/split-image-grid.js";
import mergeImages from "./services/merge-images.js";
import svgToImage from "./services/svg-to-image.js";
import imageToBase64 from "./services/image-to-base64.js";
import base64ToImage from "./services/base64-to-image.js";
import faviconGenerator from "./services/favicon-generator.js";
import memeGenerator from "./services/meme-generator.js";
import exifViewer from "./services/exif-viewer.js";
import removeExifData from "./services/remove-exif-data.js";
import adjustImageColor from "./services/adjust-image-color.js";
import pixelateImage from "./services/pixelate-image.js";
import batchImageRenamer from "./services/batch-image-renamer.js";
import gifMakerImages from "./services/gif-maker-images.js";
import splitGifFrames from "./services/split-gif-frames.js";
import imageToAscii from "./services/image-to-ascii.js";
import colorBlindnessSimulator from "./services/color-blindness-simulator.js";

export const tools = [
  imageConvert,
  imageResize,
  imageCompress,
  imageCompressKb,
  removeBackground,
  passportPhoto,
  signatureResizer,
  cropRotate,
  heicToJpg,
  imageOcr,
  imageEnhance,
  imageWatermark,
  changeBackgroundColor,
  blurFaceCensor,
  imageColorPicker,
  blackWhiteFilter,
  invertImageColors,
  roundImageCorners,
  addImageBorder,
  splitImageGrid,
  mergeImages,
  svgToImage,
  imageToBase64,
  base64ToImage,
  faviconGenerator,
  memeGenerator,
  exifViewer,
  removeExifData,
  adjustImageColor,
  pixelateImage,
  batchImageRenamer,
  gifMakerImages,
  splitGifFrames,
  imageToAscii,
  colorBlindnessSimulator,
];
