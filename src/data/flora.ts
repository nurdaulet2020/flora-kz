import tulip from "@/assets/plant-tulip.jpg";
import apple from "@/assets/plant-apple.jpg";
import saxaul from "@/assets/plant-saxaul.jpg";

export type Plant = {
  id: string;
  name: string;
  latin: string;
  family: string;
  status: "Красная книга" | "Эндемик" | "Обычный вид";
  region: string;
  image: string;
  note: string;
};

export const plants: Plant[] = [
  {
    id: "tulipa-greigii",
    name: "Тюльпан Грейга",
    latin: "Tulipa greigii",
    family: "Лилейные",
    status: "Красная книга",
    region: "Каратау, Южный Казахстан",
    image: tulip,
    note: "Цветёт в апреле на щебнистых склонах. Родоначальник большинства садовых сортов.",
  },
  {
    id: "malus-sieversii",
    name: "Яблоня Сиверса",
    latin: "Malus sieversii",
    family: "Розовые",
    status: "Эндемик",
    region: "Заилийский Алатау",
    image: apple,
    note: "Дикий предок всех культурных яблонь мира. Реликтовые леса Тянь-Шаня.",
  },
  {
    id: "haloxylon",
    name: "Саксаул чёрный",
    latin: "Haloxylon aphyllum",
    family: "Амарантовые",
    status: "Обычный вид",
    region: "Кызылкум, Бетпак-Дала",
    image: saxaul,
    note: "Держит пески и даёт тень в пустыне. Корни уходят на глубину до 10 метров.",
  },
];

export type Observation = {
  id: string;
  plant: string;
  latin: string;
  place: string;
  date: string;
  confidence: number;
};

export const observations: Observation[] = [
  { id: "o1", plant: "Тюльпан Грейга", latin: "Tulipa greigii", place: "ущелье Боролдай", date: "18 апреля", confidence: 97 },
  { id: "o2", plant: "Ирис Альберта", latin: "Iris alberti", place: "Аксу-Жабаглы", date: "22 апреля", confidence: 91 },
  { id: "o3", plant: "Яблоня Сиверса", latin: "Malus sieversii", place: "Талгарский перевал", date: "3 мая", confidence: 88 },
  { id: "o4", plant: "Ковыль волосатик", latin: "Stipa capillata", place: "Коргалжын", date: "11 июня", confidence: 94 },
  { id: "o5", plant: "Саксаул чёрный", latin: "Haloxylon aphyllum", place: "Бетпак-Дала", date: "2 июля", confidence: 99 },
];

export const regions = [
  { name: "Заилийский Алатау", finds: 412, x: 74, y: 76 },
  { name: "Аксу-Жабаглы", finds: 268, x: 46, y: 80 },
  { name: "Коргалжын", finds: 154, x: 48, y: 40 },
  { name: "Бетпак-Дала", finds: 97, x: 55, y: 58 },
  { name: "Алтай", finds: 133, x: 86, y: 26 },
  { name: "Мангистау", finds: 61, x: 12, y: 60 },
];
