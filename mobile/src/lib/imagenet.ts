// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/**
 * Ánh xạ 1000 lớp ImageNet (model MobileNet, dùng cho bản WEB) sang từ trong từ điển Scanlinguo.
 * Khóa là tên đầu tiên của lớp ImageNet (phần trước dấu phẩy), giá trị là `word` trong dictionary.ts.
 */
import { IMAGENET_CLASSES } from '@tensorflow-models/mobilenet/dist/imagenet_classes';

export const IMAGENET_MAP: Record<string, string> = {};
const add = (word: string, names: string[]) => names.forEach(n => { IMAGENET_MAP[n.toLowerCase()] = word; });

add('Pen', ['ballpoint', 'fountain pen', 'quill']);
add('Bottle', ['water bottle', 'pop bottle', 'beer bottle', 'wine bottle', 'pill bottle', 'water jug']);
add('Mug', ['coffee mug', 'cup', 'measuring cup']);
add('Keyboard', ['computer keyboard']);
add('Mouse', ['mouse']);
add('Backpack', ['backpack']);
add('Plate', ['plate']);
add('Bowl', ['soup bowl', 'mixing bowl']);
add('Spoon', ['wooden spoon', 'ladle']);
add('Towel', ['bath towel', 'paper towel']);
add('Door', ['sliding door']);
add('Window', ['window screen', 'window shade']);
add('Camera', ['reflex camera', 'polaroid camera', 'lens cap']);
add('Watch', ['digital watch', 'stopwatch']);
add('Clock', ['analog clock', 'digital clock', 'wall clock']);
add('Book', ['comic book', 'book jacket']);
add('Desk', ['desk']);
add('Table', ['dining table']);
add('Chair', ['barber chair', 'folding chair', 'rocking chair']);
add('Sofa', ['studio couch']);
add('Lamp', ['table lamp', 'lampshade']);
add('Pillow', ['pillow']);
add('Umbrella', ['umbrella']);
add('Bag', ['purse', 'plastic bag', 'mailbag']);
add('Toy', ['teddy']);
add('Laptop', ['laptop', 'notebook']);
add('Phone', ['cellular telephone', 'dial telephone', 'pay-phone']);
add('Television', ['television', 'monitor', 'screen']);
add('Car', ['sports car', 'racer', 'beach wagon', 'cab', 'minivan', 'convertible', 'jeep', 'limousine']);
add('Bicycle', ['mountain bike', 'bicycle-built-for-two']);
add('Motorcycle', ['moped', 'motor scooter']);
add('Helmet', ['crash helmet', 'football helmet']);
add('Jeans', ['jean']);
add('Dress', ['gown']);
add('Scarf', ['stole']);
add('Tie', ['windsor tie', 'bow tie', 'bolo tie']);
add('Necklace', ['necklace']);
add('Shoe', ['running shoe', 'sandal', 'loafer', 'cowboy boot']);
add('Hat', ['cowboy hat', 'sombrero']);
add('Shirt', ['jersey', 'sweatshirt']);
add('Jacket', ['cardigan', 'trench coat', 'fur coat', 'lab coat', 'suit']);
add('Glasses', ['sunglasses', 'sunglass']);
add('Pizza', ['pizza']);
add('Bread', ['french loaf', 'bagel']);
add('Fruit', ['granny smith', 'pineapple', 'pomegranate', 'fig', 'jackfruit', 'custard apple']);
add('Vegetable', ['broccoli', 'head cabbage', 'cucumber', 'bell pepper', 'mushroom']);
add('Coffee', ['espresso']);
add('Plant', ['pot']);
add('Flower', ['daisy']);
add('Cat', ['tabby', 'tiger cat', 'persian cat', 'siamese cat', 'egyptian cat']);
add('Vase', ['vase']);
add('Candle', ['candle']);
add('Fan', ['electric fan']);
add('Refrigerator', ['refrigerator']);
add('Microwave', ['microwave']);
add('Teapot', ['teapot']);
add('Pan', ['frying pan', 'wok']);
add('Sink', ['washbasin']);
add('Eraser', ['rubber eraser']);
add('Ruler', ['rule']);
add('Guitar', ['acoustic guitar', 'electric guitar']);
add('Piano', ['grand piano', 'upright']);
add('Speaker', ['loudspeaker']);
add('Remote control', ['remote control']);
add('Microphone', ['microphone']);
add('Bus', ['school bus', 'minibus', 'trolleybus']);
add('Train', ['bullet train', 'electric locomotive', 'steam locomotive', 'passenger car']);
add('Airplane', ['airliner']);
add('Boat', ['lifeboat', 'speedboat', 'canoe', 'yawl']);
add('Butterfly', ['admiral', 'ringlet', 'monarch', 'cabbage butterfly', 'sulphur butterfly', 'lycaenid']);
add('Horse', ['sorrel']);
add('Turtle', ['loggerhead', 'leatherback turtle', 'mud turtle', 'terrapin', 'box turtle']);
add('Rabbit', ['wood rabbit', 'hare', 'angora']);
add('Banana', ['banana']);
add('Orange', ['orange']);
add('Lemon', ['lemon']);
add('Strawberry', ['strawberry']);
add('Ice cream', ['ice cream', 'ice lolly']);
add('Hamburger', ['cheeseburger']);
add('Sock', ['sock']);
add('Wallet', ['wallet']);

const INDEX_BY_NAME = new Map<string, number>(
  Object.entries(IMAGENET_CLASSES).map(([i, name]) => [name as string, Number(i)]),
);

/** Lớp ImageNet -> nhãn: từ trong từ điển nếu ánh xạ được, nếu không thì tên lớp (để báo "Có thể là: …"). */
export function imagenetToLabel(className: string): string {
  const first = className.split(',')[0].trim();
  const mapped = IMAGENET_MAP[first.toLowerCase()];
  if (mapped) return mapped;
  const idx = INDEX_BY_NAME.get(className);
  if (idx !== undefined) {
    if (idx >= 151 && idx <= 268) return 'Dog'; // 118 giống chó
    if ((idx >= 7 && idx <= 24) || (idx >= 80 && idx <= 100) || (idx >= 127 && idx <= 146)) return 'Bird';
  }
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/** Gộp xác suất các lớp cùng ánh xạ về một từ (vd. nhiều giống chó -> Dog), sắp xếp giảm dần. */
export function predictionsToLabels(preds: { className: string; probability: number }[]) {
  const sum = new Map<string, number>();
  for (const p of preds) {
    const label = imagenetToLabel(p.className);
    sum.set(label, (sum.get(label) ?? 0) + p.probability);
  }
  return [...sum.entries()]
    .map(([text, confidence], index) => ({ text, confidence: Math.min(1, confidence), index }))
    .sort((a, b) => b.confidence - a.confidence);
}
