// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/**
 * Từ điển các đồ vật Scanlinguo hỗ trợ (MVP: tập vật thể quen thuộc, giới hạn).
 * `labels`: nhãn tiếng Anh dùng để khớp kết quả ML Kit. Từ chỉ TỰ NHẬN DIỆN được khi có ít nhất một nhãn nằm trong
 * bản đồ nhãn của ML Kit (xem mlkitLabels.ts); các từ còn lại (vd. Pen, Bottle, Keyboard) chỉ chọn tay qua "Chọn từ khác…".
 */
import { MLKIT_LABELS } from './mlkitLabels';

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
  e('mug', 'Mug', '/mʌɡ/', 'Cái cốc, cái ly', 'I drink coffee from my mug.', 'Tôi uống cà phê bằng chiếc cốc của mình.', 'household', ['Mug', 'Cup', 'Saucer', 'Coffee cup']),
  e('bottle', 'Bottle', '/ˈbɒt.əl/', 'Cái chai, bình', 'Please fill the bottle with water.', 'Làm ơn đổ đầy nước vào chai.', 'household', ['Bottle', 'Water bottle', 'Plastic bottle']),
  e('chair', 'Chair', '/tʃeər/', 'Cái ghế', 'She is sitting on a wooden chair.', 'Cô ấy đang ngồi trên một chiếc ghế gỗ.', 'household', ['Chair', 'Office chair', 'Stool']),
  e('table', 'Table', '/ˈteɪ.bəl/', 'Cái bàn', 'We eat dinner at the table.', 'Chúng tôi ăn tối ở bàn.', 'household', ['Table', 'Tablecloth', 'Placemat', 'Dining table']),
  e('bed', 'Bed', '/bed/', 'Cái giường', 'I make my bed every morning.', 'Tôi dọn giường mỗi sáng.', 'household', ['Bed', 'Bunk bed', 'Bedroom']),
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
  e('toy', 'Toy', '/tɔɪ/', 'Đồ chơi', 'The child is playing with a toy.', 'Đứa trẻ đang chơi với một món đồ chơi.', 'household', ['Toy', 'Stuffed toy', 'Plush', 'Lego', 'Teddy bear']),
  e('towel', 'Towel', '/ˈtaʊ.əl/', 'Cái khăn tắm', 'Dry your hands with a towel.', 'Lau khô tay bằng khăn.', 'household', ['Towel']),
  e('door', 'Door', '/dɔːr/', 'Cánh cửa', 'Please close the door.', 'Làm ơn đóng cửa lại.', 'household', ['Door', 'Doorknob']),
  e('window', 'Window', '/ˈwɪn.dəʊ/', 'Cửa sổ', 'Open the window to let in fresh air.', 'Mở cửa sổ cho không khí trong lành vào.', 'household', ['Window', 'Window blind']),
  e('curtain', 'Curtain', '/ˈkɜː.tən/', 'Rèm cửa', 'Please close the curtains.', 'Làm ơn kéo rèm lại.', 'household', ['Curtain']),
  e('drawer', 'Drawer', '/drɔːr/', 'Ngăn kéo', 'The keys are in the top drawer.', 'Chìa khóa ở trong ngăn kéo trên cùng.', 'household', ['Drawer', 'Cabinetry']),
  e('vase', 'Vase', '/vɑːz/', 'Bình hoa, lọ hoa', 'She put the roses in a vase.', 'Cô ấy cắm hoa hồng vào bình.', 'household', ['Vase']),
  e('candle', 'Candle', '/ˈkæn.dəl/', 'Cây nến', 'Light a candle, please.', 'Làm ơn thắp một cây nến.', 'household', ['Candle']),
  e('fan', 'Fan', '/fæn/', 'Cái quạt', 'Turn on the fan, it is hot.', 'Bật quạt lên đi, trời nóng quá.', 'household', ['Fan', 'Electric fan']),
  e('refrigerator', 'Refrigerator', '/rɪˈfrɪdʒ.ər.eɪ.tər/', 'Tủ lạnh', 'The milk is in the refrigerator.', 'Sữa ở trong tủ lạnh.', 'household', ['Refrigerator', 'Fridge']),
  e('microwave', 'Microwave', '/ˈmaɪ.krə.weɪv/', 'Lò vi sóng', 'Heat the soup in the microwave.', 'Hâm nóng súp trong lò vi sóng.', 'household', ['Microwave', 'Microwave oven']),
  e('teapot', 'Teapot', '/ˈtiː.pɒt/', 'Ấm trà', 'There is hot tea in the teapot.', 'Có trà nóng trong ấm.', 'household', ['Teapot']),
  e('pan', 'Pan', '/pæn/', 'Cái chảo', 'Fry the fish in a pan.', 'Rán cá trong chảo.', 'household', ['Pan', 'Frying pan']),
  e('sink', 'Sink', '/sɪŋk/', 'Bồn rửa', 'Wash the dishes in the sink.', 'Rửa bát trong bồn rửa.', 'household', ['Sink']),
  // Học tập
  e('book', 'Book', '/bʊk/', 'Quyển sách', 'I am reading an English book.', 'Tôi đang đọc một cuốn sách tiếng Anh.', 'study', ['Book', 'Comics', 'Fiction', 'Novel']),
  e('pen', 'Pen', '/pen/', 'Cây bút', 'Can I borrow your pen?', 'Mình mượn bút của bạn được không?', 'study', ['Pen', 'Pencil', 'Writing implement', 'Marker']),
  e('desk', 'Desk', '/desk/', 'Cái bàn học, bàn làm việc', 'My desk is next to the window.', 'Bàn học của tôi ở cạnh cửa sổ.', 'study', ['Desk', 'Computer desk', 'Workstation']),
  e('backpack', 'Backpack', '/ˈbæk.pæk/', 'Ba lô', 'He carries his laptop in a backpack.', 'Anh ấy mang máy tính trong ba lô.', 'study', ['Backpack', 'Rucksack']),
  e('scissors', 'Scissors', '/ˈsɪz.əz/', 'Cái kéo', 'Cut the paper with scissors.', 'Cắt giấy bằng kéo.', 'study', ['Scissors']),
  e('glasses', 'Glasses', '/ˈɡlɑː.sɪz/', 'Kính mắt', 'I need my glasses to read.', 'Tôi cần kính để đọc.', 'study', ['Glasses', 'Sunglasses', 'Goggles', 'Eyewear']),
  e('whiteboard', 'Whiteboard', '/ˈwaɪt.bɔːd/', 'Bảng trắng', 'The teacher wrote on the whiteboard.', 'Giáo viên viết lên bảng trắng.', 'study', ['Whiteboard', 'Blackboard']),
  e('newspaper', 'Newspaper', '/ˈnjuːzˌpeɪ.pər/', 'Tờ báo', 'My father reads the newspaper every day.', 'Bố tôi đọc báo mỗi ngày.', 'study', ['Newspaper', 'News']),
  e('eraser', 'Eraser', '/ɪˈreɪ.zər/', 'Cục tẩy, cục gôm', 'Can I use your eraser?', 'Mình dùng cục tẩy của bạn được không?', 'study', ['Eraser', 'Rubber eraser']),
  e('ruler', 'Ruler', '/ˈruː.lər/', 'Thước kẻ', 'Draw a line with a ruler.', 'Vẽ một đường thẳng bằng thước kẻ.', 'study', ['Ruler']),
  e('guitar', 'Guitar', '/ɡɪˈtɑːr/', 'Đàn ghi-ta', 'He plays the guitar very well.', 'Anh ấy chơi ghi-ta rất hay.', 'study', ['Guitar']),
  e('piano', 'Piano', '/piˈæn.əʊ/', 'Đàn piano', 'She practises the piano every day.', 'Cô ấy tập đàn piano mỗi ngày.', 'study', ['Piano']),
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
  e('motorcycle', 'Motorcycle', '/ˈməʊ.təˌsaɪ.kəl/', 'Xe máy', 'He rides a motorcycle to work.', 'Anh ấy đi xe máy đi làm.', 'tech', ['Motorcycle', 'Scooter']),
  e('speaker', 'Speaker', '/ˈspiː.kər/', 'Cái loa', 'The music comes from this speaker.', 'Nhạc phát ra từ chiếc loa này.', 'tech', ['Speaker', 'Loudspeaker', 'Subwoofer']),
  e('remote', 'Remote control', '/rɪˌməʊt kənˈtrəʊl/', 'Điều khiển từ xa', 'Where is the remote control?', 'Cái điều khiển từ xa ở đâu?', 'tech', ['Remote control']),
  e('microphone', 'Microphone', '/ˈmaɪ.krə.fəʊn/', 'Micrô', 'Please speak into the microphone.', 'Vui lòng nói vào micrô.', 'tech', ['Microphone']),
  e('bus', 'Bus', '/bʌs/', 'Xe buýt', 'I go to school by bus.', 'Tôi đi học bằng xe buýt.', 'tech', ['Bus']),
  e('train', 'Train', '/treɪn/', 'Tàu hỏa', 'The train leaves at nine.', 'Tàu hỏa khởi hành lúc chín giờ.', 'tech', ['Train']),
  e('airplane', 'Airplane', '/ˈeə.pleɪn/', 'Máy bay', 'The airplane is flying above the clouds.', 'Máy bay đang bay trên những đám mây.', 'tech', ['Airplane', 'Airliner', 'Aircraft']),
  e('boat', 'Boat', '/bəʊt/', 'Con thuyền', 'We crossed the river by boat.', 'Chúng tôi qua sông bằng thuyền.', 'tech', ['Boat', 'Sailboat', 'Speedboat']),
  // Thiên nhiên
  e('plant', 'Plant', '/plɑːnt/', 'Cây, cây cảnh', 'I water my plant every morning.', 'Tôi tưới cây mỗi sáng.', 'nature', ['Plant', 'Houseplant', 'Flowerpot', 'Leaf']),
  e('flower', 'Flower', '/ˈflaʊ.ər/', 'Bông hoa', 'This flower smells lovely.', 'Bông hoa này có mùi thơm dễ chịu.', 'nature', ['Flower', 'Petal', 'Rose', 'Bouquet']),
  e('tree', 'Tree', '/triː/', 'Cái cây (cây lớn)', 'There is a big tree in the park.', 'Có một cái cây lớn trong công viên.', 'nature', ['Tree', 'Trunk', 'Branch', 'Twig']),
  e('grass', 'Grass', '/ɡrɑːs/', 'Cỏ', 'The children are playing on the grass.', 'Bọn trẻ đang chơi trên bãi cỏ.', 'nature', ['Grass', 'Lawn', 'Field', 'Prairie']),
  e('sky', 'Sky', '/skaɪ/', 'Bầu trời', 'The sky is clear today.', 'Hôm nay bầu trời trong xanh.', 'nature', ['Sky', 'Cloud']),
  e('dog', 'Dog', '/dɒɡ/', 'Con chó', 'My dog loves to run.', 'Con chó của tôi rất thích chạy.', 'nature', ['Dog', 'Puppy']),
  e('cat', 'Cat', '/kæt/', 'Con mèo', 'The cat is sleeping in the sun.', 'Con mèo đang ngủ dưới nắng.', 'nature', ['Cat', 'Kitten']),
  e('bird', 'Bird', '/bɜːd/', 'Con chim', 'A bird is singing outside.', 'Một con chim đang hót bên ngoài.', 'nature', ['Bird']),
  e('butterfly', 'Butterfly', '/ˈbʌt.ə.flaɪ/', 'Con bướm', 'A butterfly landed on the flower.', 'Một con bướm đậu trên bông hoa.', 'nature', ['Butterfly']),
  e('horse', 'Horse', '/hɔːs/', 'Con ngựa', 'The horse is running in the field.', 'Con ngựa đang chạy trên cánh đồng.', 'nature', ['Horse']),
  e('turtle', 'Turtle', '/ˈtɜː.təl/', 'Con rùa', 'The turtle walks slowly.', 'Con rùa đi chậm rãi.', 'nature', ['Turtle']),
  e('rabbit', 'Rabbit', '/ˈræb.ɪt/', 'Con thỏ', 'The rabbit is eating a carrot.', 'Con thỏ đang ăn cà rốt.', 'nature', ['Rabbit']),
  // Đồ ăn
  e('bread', 'Bread', '/bred/', 'Bánh mì', 'I have bread for breakfast.', 'Tôi ăn bánh mì cho bữa sáng.', 'food', ['Bread', 'Baked goods', 'Loaf']),
  e('cake', 'Cake', '/keɪk/', 'Bánh ngọt', 'We bought a cake for her birthday.', 'Chúng tôi mua bánh cho sinh nhật cô ấy.', 'food', ['Cake', 'Icing', 'Cupcake', 'Dessert']),
  e('fruit', 'Fruit', '/fruːt/', 'Trái cây', 'Eating fruit is good for you.', 'Ăn trái cây tốt cho sức khỏe.', 'food', ['Fruit', 'Apple']),
  e('vegetable', 'Vegetable', '/ˈvedʒ.tə.bəl/', 'Rau củ', 'She grows vegetables in her garden.', 'Cô ấy trồng rau trong vườn.', 'food', ['Vegetable', 'Carrot', 'Tomato']),
  e('coffee', 'Coffee', '/ˈkɒf.i/', 'Cà phê', 'I need a cup of coffee.', 'Tôi cần một tách cà phê.', 'food', ['Coffee', 'Cappuccino', 'Espresso', 'Latte']),
  e('egg', 'Egg', '/eɡ/', 'Quả trứng', 'He cooked an egg for lunch.', 'Anh ấy nấu một quả trứng cho bữa trưa.', 'food', ['Egg']),
  e('juice', 'Juice', '/dʒuːs/', 'Nước ép', 'I would like a glass of orange juice.', 'Tôi muốn một ly nước cam.', 'food', ['Juice']),
  e('pizza', 'Pizza', '/ˈpiːt.sə/', 'Bánh pizza', 'We ordered a large pizza.', 'Chúng tôi đã gọi một chiếc pizza cỡ lớn.', 'food', ['Pizza']),
  e('cookie', 'Cookie', '/ˈkʊk.i/', 'Bánh quy', 'She baked a cookie for me.', 'Cô ấy nướng một chiếc bánh quy cho tôi.', 'food', ['Cookie', 'Biscuit']),
  e('banana', 'Banana', '/bəˈnɑː.nə/', 'Quả chuối', 'I eat a banana after lunch.', 'Tôi ăn một quả chuối sau bữa trưa.', 'food', ['Banana']),
  e('orange', 'Orange', '/ˈɒr.ɪndʒ/', 'Quả cam', 'This orange is very sweet.', 'Quả cam này rất ngọt.', 'food', ['Orange']),
  e('lemon', 'Lemon', '/ˈlem.ən/', 'Quả chanh vàng', 'Add some lemon to your tea.', 'Thêm một ít chanh vào trà của bạn.', 'food', ['Lemon']),
  e('strawberry', 'Strawberry', '/ˈstrɔː.bər.i/', 'Quả dâu tây', 'There is a strawberry on the cake.', 'Có một quả dâu tây trên bánh.', 'food', ['Strawberry']),
  e('icecream', 'Ice cream', '/ˌaɪs ˈkriːm/', 'Kem', 'The children love ice cream.', 'Bọn trẻ rất thích kem.', 'food', ['Ice cream', 'Gelato']),
  e('hamburger', 'Hamburger', '/ˈhæmˌbɜː.ɡər/', 'Bánh hăm-bơ-gơ', 'I ordered a hamburger and a drink.', 'Tôi đã gọi một chiếc hăm-bơ-gơ và đồ uống.', 'food', ['Hamburger', 'Cheeseburger']),
  // Trang phục
  e('shoe', 'Shoe', '/ʃuː/', 'Chiếc giày', 'These shoes are very comfortable.', 'Đôi giày này rất thoải mái.', 'clothing', ['Shoe', 'Footwear', 'Sneakers', 'Boot']),
  e('hat', 'Hat', '/hæt/', 'Cái mũ, cái nón', 'Wear a hat when it is sunny.', 'Đội mũ khi trời nắng.', 'clothing', ['Hat', 'Cap', 'Beanie', 'Sun hat']),
  e('shirt', 'Shirt', '/ʃɜːt/', 'Cái áo sơ mi, áo', 'He is wearing a blue shirt.', 'Anh ấy đang mặc một chiếc áo màu xanh.', 'clothing', ['Shirt', 'T-shirt', 'Jersey', 'Sleeve']),
  e('jacket', 'Jacket', '/ˈdʒæk.ɪt/', 'Áo khoác', 'Take a jacket, it is cold outside.', 'Mang áo khoác đi, bên ngoài lạnh đấy.', 'clothing', ['Jacket', 'Outerwear', 'Blazer', 'Coat', 'Hoodie']),
  e('watch', 'Watch', '/wɒtʃ/', 'Đồng hồ đeo tay', 'My watch is five minutes slow.', 'Đồng hồ của tôi chậm năm phút.', 'clothing', ['Watch', 'Wristwatch', 'Smartwatch']),
  e('helmet', 'Helmet', '/ˈhel.mət/', 'Mũ bảo hiểm', 'Always wear a helmet on a motorbike.', 'Luôn đội mũ bảo hiểm khi đi xe máy.', 'clothing', ['Helmet']),
  e('jeans', 'Jeans', '/dʒiːnz/', 'Quần jean', 'These jeans are too long for me.', 'Chiếc quần jean này quá dài với tôi.', 'clothing', ['Jeans', 'Denim']),
  e('dress', 'Dress', '/dres/', 'Cái váy đầm', 'She is wearing a red dress.', 'Cô ấy đang mặc một chiếc váy đỏ.', 'clothing', ['Dress', 'Gown']),
  e('scarf', 'Scarf', '/skɑːf/', 'Khăn quàng cổ', 'Wear a scarf, it is windy.', 'Quàng khăn vào, trời đang gió.', 'clothing', ['Scarf']),
  e('tie', 'Tie', '/taɪ/', 'Cà vạt', 'He wears a tie to the office.', 'Anh ấy đeo cà vạt đi làm.', 'clothing', ['Tie', 'Necktie']),
  e('necklace', 'Necklace', '/ˈnek.ləs/', 'Vòng cổ, dây chuyền', 'Her necklace is made of silver.', 'Dây chuyền của cô ấy làm bằng bạc.', 'clothing', ['Necklace', 'Jewellery']),
  e('ring', 'Ring', '/rɪŋ/', 'Chiếc nhẫn', 'She wears a gold ring.', 'Cô ấy đeo một chiếc nhẫn vàng.', 'clothing', ['Ring']),
  e('sock', 'Sock', '/sɒk/', 'Chiếc tất, chiếc vớ', 'I lost one sock.', 'Tôi bị mất một chiếc tất.', 'clothing', ['Sock']),
  e('shorts', 'Shorts', '/ʃɔːts/', 'Quần soóc', 'He wears shorts in summer.', 'Anh ấy mặc quần soóc vào mùa hè.', 'clothing', ['Shorts']),
  e('wallet', 'Wallet', '/ˈwɒl.ɪt/', 'Cái ví', 'My wallet is in my pocket.', 'Ví của tôi ở trong túi quần.', 'clothing', ['Wallet']),
];

/** Từ có thể được ML Kit (model mặc định) tự nhận diện. */
export const isDetectable = (d: DictionaryEntry) => d.labels.some(l => MLKIT_LABELS.has(l));

export const findEntry = (id: string) => DICTIONARY.find(d => d.id === id);

/** Hình minh họa cho từng từ, dùng khi thẻ chưa có ảnh trên máy (ví dụ ảnh đang tải về từ tài khoản). */
const ILLUSTRATIONS: Record<string, string> = {
  mug: '☕',
  bottle: '🧴',
  chair: '🪑',
  table: '🍽️',
  bed: '🛏️',
  sofa: '🛋️',
  lamp: '💡',
  clock: '🕰️',
  mirror: '🪞',
  pillow: '🛌',
  plate: '🍽️',
  bowl: '🥣',
  spoon: '🥄',
  umbrella: '☂️',
  bag: '👜',
  toy: '🧸',
  towel: '🛁',
  door: '🚪',
  window: '🪟',
  curtain: '🪟',
  drawer: '🗄️',
  book: '📖',
  pen: '🖊️',
  desk: '🖥️',
  backpack: '🎒',
  scissors: '✂️',
  glasses: '👓',
  whiteboard: '📋',
  newspaper: '📰',
  laptop: '💻',
  phone: '📱',
  keyboard: '⌨️',
  mouse: '🖱️',
  television: '📺',
  camera: '📷',
  headphones: '🎧',
  car: '🚗',
  bicycle: '🚲',
  motorcycle: '🏍️',
  plant: '🪴',
  flower: '🌸',
  tree: '🌳',
  grass: '🌱',
  sky: '☁️',
  dog: '🐶',
  cat: '🐱',
  bird: '🐦',
  bread: '🍞',
  cake: '🍰',
  fruit: '🍎',
  vegetable: '🥦',
  coffee: '☕',
  egg: '🥚',
  juice: '🧃',
  pizza: '🍕',
  cookie: '🍪',
  shoe: '👟',
  hat: '👒',
  shirt: '👕',
  jacket: '🧥',
  watch: '⌚',
  helmet: '⛑️',
  jeans: '👖',
  dress: '👗',
  scarf: '🧣',
  tie: '👔',
  necklace: '📿',
  vase: '🏺',
  candle: '🕯️',
  fan: '🌀',
  refrigerator: '🧊',
  microwave: '🍲',
  teapot: '🫖',
  pan: '🍳',
  sink: '🚰',
  eraser: '🧽',
  ruler: '📏',
  guitar: '🎸',
  piano: '🎹',
  speaker: '🔊',
  remote: '🎛️',
  microphone: '🎤',
  bus: '🚌',
  train: '🚆',
  airplane: '✈️',
  boat: '⛵',
  butterfly: '🦋',
  horse: '🐴',
  turtle: '🐢',
  rabbit: '🐰',
  banana: '🍌',
  orange: '🍊',
  lemon: '🍋',
  strawberry: '🍓',
  icecream: '🍦',
  hamburger: '🍔',
  ring: '💍',
  sock: '🧦',
  shorts: '🩳',
  wallet: '👛',
};

/** Minh họa của thẻ: theo từ trong từ điển, nếu không có thì theo chủ đề. */
export function illustrationFor(card: { dictionaryId?: string | null; word: string; topic: string }): string {
  const id = card.dictionaryId ?? DICTIONARY.find(d => d.word.toLowerCase() === card.word.trim().toLowerCase())?.id;
  return (id && ILLUSTRATIONS[id]) || TOPICS.find(t => t.id === card.topic)?.emoji || '🖼️';
}
export const topicLabel = (id: string) => TOPICS.find(t => t.id === id)?.label ?? 'Khác';
