// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/**
 * Từ điển các đồ vật Scanlinguo hỗ trợ (MVP: tập vật thể quen thuộc, giới hạn).
 * `labels` là các nhãn tiếng Anh mà Google ML Kit Image Labeling có thể trả về cho vật thể đó.
 */
export type TopicId = 'household' | 'study' | 'tech' | 'nature' | 'food' | 'clothing';

export type DictionaryEntry = {
  id: string;
  word: string;
  ipa: string;
  pos: 'noun';
  meaning: string;
  example: string;
  exampleVi: string;
  topic: TopicId;
  labels: string[];
};

export const TOPICS: { id: TopicId; label: string; emoji: string }[] = [
  { id: 'household', label: 'Đồ dùng', emoji: '🏠' },
  { id: 'study', label: 'Học tập', emoji: '📚' },
  { id: 'tech', label: 'Công nghệ', emoji: '💻' },
  { id: 'nature', label: 'Thiên nhiên', emoji: '🌿' },
  { id: 'food', label: 'Đồ ăn', emoji: '🍞' },
  { id: 'clothing', label: 'Trang phục', emoji: '👕' },
];

const e = (
  id: string, word: string, ipa: string, meaning: string, example: string, exampleVi: string,
  topic: TopicId, labels: string[],
): DictionaryEntry => ({ id, word, ipa, pos: 'noun', meaning, example, exampleVi, topic, labels });

export const DICTIONARY: DictionaryEntry[] = [
  // Đồ dùng trong nhà
  e('mug', 'Mug', '/mʌɡ/', 'Cái cốc, cái ly', 'I drink coffee from my mug.', 'Tôi uống cà phê bằng chiếc cốc của mình.', 'household', ['Mug', 'Cup', 'Coffee cup', 'Teacup']),
  e('bottle', 'Bottle', '/ˈbɒt.əl/', 'Cái chai, bình', 'Please fill the bottle with water.', 'Làm ơn đổ đầy nước vào chai.', 'household', ['Bottle', 'Water bottle', 'Plastic bottle']),
  e('chair', 'Chair', '/tʃeər/', 'Cái ghế', 'She is sitting on a wooden chair.', 'Cô ấy đang ngồi trên một chiếc ghế gỗ.', 'household', ['Chair', 'Office chair', 'Stool']),
  e('table', 'Table', '/ˈteɪ.bəl/', 'Cái bàn', 'We eat dinner at the table.', 'Chúng tôi ăn tối ở bàn.', 'household', ['Table', 'Dining table', 'Coffee table']),
  e('bed', 'Bed', '/bed/', 'Cái giường', 'I make my bed every morning.', 'Tôi dọn giường mỗi sáng.', 'household', ['Bed', 'Bed sheet', 'Bedroom']),
  e('sofa', 'Sofa', '/ˈsəʊ.fə/', 'Ghế sô-pha', 'The cat is sleeping on the sofa.', 'Con mèo đang ngủ trên ghế sô-pha.', 'household', ['Couch', 'Sofa', 'Loveseat']),
  e('lamp', 'Lamp', '/læmp/', 'Cái đèn', 'Turn on the desk lamp, please.', 'Làm ơn bật đèn bàn lên.', 'household', ['Lamp', 'Desk lamp', 'Lampshade', 'Light fixture']),
  e('clock', 'Clock', '/klɒk/', 'Đồng hồ (treo tường, để bàn)', 'The clock on the wall is fast.', 'Đồng hồ trên tường chạy nhanh.', 'household', ['Clock', 'Wall clock', 'Alarm clock']),
  e('mirror', 'Mirror', '/ˈmɪr.ər/', 'Cái gương', 'He looked at himself in the mirror.', 'Anh ấy nhìn mình trong gương.', 'household', ['Mirror']),
  e('pillow', 'Pillow', '/ˈpɪl.əʊ/', 'Cái gối', 'This pillow is very soft.', 'Chiếc gối này rất mềm.', 'household', ['Pillow', 'Cushion', 'Throw pillow']),
  e('plate', 'Plate', '/pleɪt/', 'Cái đĩa', 'Put the cake on a plate.', 'Đặt bánh lên đĩa.', 'household', ['Plate', 'Dishware']),
  e('bowl', 'Bowl', '/bəʊl/', 'Cái bát, cái tô', 'I had a bowl of noodles.', 'Tôi đã ăn một tô mì.', 'household', ['Bowl', 'Mixing bowl']),
  e('spoon', 'Spoon', '/spuːn/', 'Cái thìa, cái muỗng', 'Stir the tea with a spoon.', 'Khuấy trà bằng thìa.', 'household', ['Spoon', 'Cutlery']),
  e('umbrella', 'Umbrella', '/ʌmˈbrel.ə/', 'Cái ô, cái dù', 'Take an umbrella, it might rain.', 'Mang theo ô đi, trời có thể mưa.', 'household', ['Umbrella']),
  e('bag', 'Bag', '/bæɡ/', 'Cái túi', 'My bag is on the chair.', 'Túi của tôi ở trên ghế.', 'household', ['Bag', 'Handbag', 'Tote bag', 'Shopping bag']),
  e('toy', 'Toy', '/tɔɪ/', 'Đồ chơi', 'The child is playing with a toy.', 'Đứa trẻ đang chơi với một món đồ chơi.', 'household', ['Toy', 'Stuffed toy', 'Plush', 'Teddy bear']),
  e('towel', 'Towel', '/ˈtaʊ.əl/', 'Cái khăn tắm', 'Dry your hands with a towel.', 'Lau khô tay bằng khăn.', 'household', ['Towel']),
  e('door', 'Door', '/dɔːr/', 'Cánh cửa', 'Please close the door.', 'Làm ơn đóng cửa lại.', 'household', ['Door', 'Doorknob']),
  e('window', 'Window', '/ˈwɪn.dəʊ/', 'Cửa sổ', 'Open the window to let in fresh air.', 'Mở cửa sổ cho không khí trong lành vào.', 'household', ['Window', 'Window blind', 'Curtain']),
  // Học tập
  e('book', 'Book', '/bʊk/', 'Quyển sách', 'I am reading an English book.', 'Tôi đang đọc một cuốn sách tiếng Anh.', 'study', ['Book', 'Paper', 'Publication', 'Comics', 'Novel']),
  e('pen', 'Pen', '/pen/', 'Cây bút', 'Can I borrow your pen?', 'Mình mượn bút của bạn được không?', 'study', ['Pen', 'Pencil', 'Writing implement', 'Marker']),
  e('desk', 'Desk', '/desk/', 'Cái bàn học, bàn làm việc', 'My desk is next to the window.', 'Bàn học của tôi ở cạnh cửa sổ.', 'study', ['Desk', 'Computer desk', 'Workstation']),
  e('backpack', 'Backpack', '/ˈbæk.pæk/', 'Ba lô', 'He carries his laptop in a backpack.', 'Anh ấy mang máy tính trong ba lô.', 'study', ['Backpack', 'Rucksack']),
  e('scissors', 'Scissors', '/ˈsɪz.əz/', 'Cái kéo', 'Cut the paper with scissors.', 'Cắt giấy bằng kéo.', 'study', ['Scissors']),
  e('glasses', 'Glasses', '/ˈɡlɑː.sɪz/', 'Kính mắt', 'I need my glasses to read.', 'Tôi cần kính để đọc.', 'study', ['Glasses', 'Sunglasses', 'Eyewear', 'Spectacles']),
  // Công nghệ
  e('laptop', 'Laptop', '/ˈlæp.tɒp/', 'Máy tính xách tay', 'I study English on my laptop.', 'Tôi học tiếng Anh trên máy tính xách tay.', 'tech', ['Laptop', 'Computer', 'Netbook', 'Personal computer']),
  e('phone', 'Phone', '/fəʊn/', 'Điện thoại', 'My phone is almost out of battery.', 'Điện thoại của tôi sắp hết pin.', 'tech', ['Mobile phone', 'Cell phone', 'Smartphone', 'Phone', 'Telephone']),
  e('keyboard', 'Keyboard', '/ˈkiː.bɔːd/', 'Bàn phím', 'This keyboard is very quiet.', 'Bàn phím này rất êm.', 'tech', ['Keyboard', 'Computer keyboard']),
  e('mouse', 'Mouse', '/maʊs/', 'Chuột máy tính', 'Click the button with your mouse.', 'Nhấn nút bằng chuột.', 'tech', ['Mouse', 'Computer mouse']),
  e('television', 'Television', '/ˈtel.ɪ.vɪʒ.ən/', 'Ti vi', 'We watched a movie on television.', 'Chúng tôi xem phim trên ti vi.', 'tech', ['Television', 'Monitor', 'Screen', 'Display device']),
  e('camera', 'Camera', '/ˈkæm.rə/', 'Máy ảnh', 'She takes photos with an old camera.', 'Cô ấy chụp ảnh bằng một chiếc máy ảnh cũ.', 'tech', ['Camera', 'Digital camera']),
  e('headphones', 'Headphones', '/ˈhed.fəʊnz/', 'Tai nghe', 'I listen to podcasts with headphones.', 'Tôi nghe podcast bằng tai nghe.', 'tech', ['Headphones', 'Headset', 'Earphones']),
  e('car', 'Car', '/kɑːr/', 'Xe ô tô', 'Their car is parked outside.', 'Xe ô tô của họ đỗ ở bên ngoài.', 'tech', ['Car', 'Vehicle', 'Automobile']),
  e('bicycle', 'Bicycle', '/ˈbaɪ.sɪ.kəl/', 'Xe đạp', 'I ride my bicycle to school.', 'Tôi đạp xe đến trường.', 'tech', ['Bicycle', 'Bike']),
  // Thiên nhiên
  e('plant', 'Plant', '/plɑːnt/', 'Cây, cây cảnh', 'I water my plant every morning.', 'Tôi tưới cây mỗi sáng.', 'nature', ['Plant', 'Houseplant', 'Flowerpot', 'Leaf']),
  e('flower', 'Flower', '/ˈflaʊ.ər/', 'Bông hoa', 'This flower smells lovely.', 'Bông hoa này có mùi thơm dễ chịu.', 'nature', ['Flower', 'Petal', 'Rose', 'Bouquet']),
  e('tree', 'Tree', '/triː/', 'Cái cây (cây lớn)', 'There is a big tree in the park.', 'Có một cái cây lớn trong công viên.', 'nature', ['Tree', 'Trunk', 'Branch']),
  e('grass', 'Grass', '/ɡrɑːs/', 'Cỏ', 'The children are playing on the grass.', 'Bọn trẻ đang chơi trên bãi cỏ.', 'nature', ['Grass', 'Lawn']),
  e('sky', 'Sky', '/skaɪ/', 'Bầu trời', 'The sky is clear today.', 'Hôm nay bầu trời trong xanh.', 'nature', ['Sky', 'Cloud']),
  e('dog', 'Dog', '/dɒɡ/', 'Con chó', 'My dog loves to run.', 'Con chó của tôi rất thích chạy.', 'nature', ['Dog', 'Puppy']),
  e('cat', 'Cat', '/kæt/', 'Con mèo', 'The cat is sleeping in the sun.', 'Con mèo đang ngủ dưới nắng.', 'nature', ['Cat', 'Kitten']),
  e('bird', 'Bird', '/bɜːd/', 'Con chim', 'A bird is singing outside.', 'Một con chim đang hót bên ngoài.', 'nature', ['Bird']),
  // Đồ ăn
  e('bread', 'Bread', '/bred/', 'Bánh mì', 'I have bread for breakfast.', 'Tôi ăn bánh mì cho bữa sáng.', 'food', ['Bread', 'Baked goods', 'Loaf']),
  e('cake', 'Cake', '/keɪk/', 'Bánh ngọt', 'We bought a cake for her birthday.', 'Chúng tôi mua bánh cho sinh nhật cô ấy.', 'food', ['Cake', 'Cupcake', 'Dessert']),
  e('fruit', 'Fruit', '/fruːt/', 'Trái cây', 'Eating fruit is good for you.', 'Ăn trái cây tốt cho sức khỏe.', 'food', ['Fruit', 'Banana', 'Apple', 'Orange']),
  e('vegetable', 'Vegetable', '/ˈvedʒ.tə.bəl/', 'Rau củ', 'She grows vegetables in her garden.', 'Cô ấy trồng rau trong vườn.', 'food', ['Vegetable', 'Carrot', 'Tomato']),
  e('coffee', 'Coffee', '/ˈkɒf.i/', 'Cà phê', 'I need a cup of coffee.', 'Tôi cần một tách cà phê.', 'food', ['Coffee', 'Espresso', 'Latte']),
  e('egg', 'Egg', '/eɡ/', 'Quả trứng', 'He cooked an egg for lunch.', 'Anh ấy nấu một quả trứng cho bữa trưa.', 'food', ['Egg']),
  // Trang phục
  e('shoe', 'Shoe', '/ʃuː/', 'Chiếc giày', 'These shoes are very comfortable.', 'Đôi giày này rất thoải mái.', 'clothing', ['Shoe', 'Footwear', 'Sneakers', 'Boot']),
  e('hat', 'Hat', '/hæt/', 'Cái mũ, cái nón', 'Wear a hat when it is sunny.', 'Đội mũ khi trời nắng.', 'clothing', ['Hat', 'Cap', 'Sun hat']),
  e('shirt', 'Shirt', '/ʃɜːt/', 'Cái áo sơ mi, áo', 'He is wearing a blue shirt.', 'Anh ấy đang mặc một chiếc áo màu xanh.', 'clothing', ['Shirt', 'T-shirt', 'Jersey', 'Sleeve']),
  e('jacket', 'Jacket', '/ˈdʒæk.ɪt/', 'Áo khoác', 'Take a jacket, it is cold outside.', 'Mang áo khoác đi, bên ngoài lạnh đấy.', 'clothing', ['Jacket', 'Coat', 'Outerwear', 'Hoodie']),
  e('watch', 'Watch', '/wɒtʃ/', 'Đồng hồ đeo tay', 'My watch is five minutes slow.', 'Đồng hồ của tôi chậm năm phút.', 'clothing', ['Watch', 'Wristwatch', 'Smartwatch']),
];

export const findEntry = (id: string) => DICTIONARY.find(d => d.id === id);
export const topicLabel = (id: string) => TOPICS.find(t => t.id === id)?.label ?? 'Khác';
