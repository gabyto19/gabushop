import type { Category } from "./types";

export const categories: Category[] = [
  {
    "id": "clothing",
    "color": "#0D6E6E",
    "name": {
      "ka": "ტანსაცმელი და ფეხსაცმელი",
      "ru": "Одежда и обувь",
      "en": "Clothing & shoes"
    }
  },
  {
    "id": "electronics",
    "color": "#2D3F6B",
    "name": {
      "ka": "ელექტრონიკა",
      "ru": "Электроника",
      "en": "Electronics"
    }
  },
  {
    "id": "car-parts",
    "color": "#743C1D",
    "name": {
      "ka": "ავტონაწილები",
      "ru": "Автозапчасти",
      "en": "Car parts"
    }
  },
  {
    "id": "moto",
    "color": "#7A2E2E",
    "name": {
      "ka": "მოტო ნაწილები",
      "ru": "Мотозапчасти",
      "en": "Moto parts"
    }
  },
  {
    "id": "kids",
    "color": "#8A6D00",
    "name": {
      "ka": "ბავშვები",
      "ru": "Детям",
      "en": "Kids"
    }
  },
  {
    "id": "pets",
    "color": "#4B5E2A",
    "name": {
      "ka": "შინაური ცხოველები",
      "ru": "Питомцы",
      "en": "Pets"
    }
  },
  {
    "id": "home",
    "color": "#476363",
    "name": {
      "ka": "სახლი და ბაღი",
      "ru": "Дом и сад",
      "en": "Home & garden"
    }
  }
];

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
