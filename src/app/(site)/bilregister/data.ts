export type CarModel = 'Citroën C1' | 'Peugeot 107' | 'Toyota Aygo';
export type CarLicense = 'racing' | 'rally' | 'kombi';

export interface CarEntry {
    startNumber?: string;
    regNumber?: string;
    carModel?: CarModel;
    owner?: string;
    license: CarLicense;
    reserved?: boolean;
}

// Bilregister for bygde B-Zero-biler i Norge (sorteres automatisk i visningen).
// - Racingbiler bruker `startNumber` og `license: 'racing'`.
// - Rallybiler bruker `regNumber` og `license: 'rally'`.
// - Kombibiler bruker `startNumber` og/eller `regNumber` og `license: 'kombi'`.
// - Reserverte startnummer bruker `startNumber`, `license: 'racing'` og `reserved: true` (telles ikke som bygde biler).
export const cars: CarEntry[] = [
    { startNumber: '3', carModel: 'Citroën C1', owner: 'Alf Peelen', license: 'racing' },
    { startNumber: '4', carModel: 'Citroën C1', owner: 'Gunnar Fadum', license: 'racing' },
    { startNumber: '5', owner: 'Torbjørn Østland', license: 'racing' },
    { startNumber: '6', carModel: 'Toyota Aygo', owner: 'Arild Andersen', license: 'racing' },
    { startNumber: '7', carModel: 'Citroën C1', owner: 'Roger Iversen', license: 'racing' },
    { startNumber: '11', carModel: 'Citroën C1', owner: 'Adolfsen Motorsport', license: 'racing' },
    { startNumber: '12', carModel: 'Peugeot 107', owner: 'Håvard Strøm', license: 'racing' },
    { startNumber: '15', carModel: 'Peugeot 107', owner: 'Gunnar Fadum', license: 'racing' },
    { startNumber: '21', carModel: 'Citroën C1', owner: 'Rune Iversen', license: 'racing' },
    { startNumber: '22', carModel: 'Citroën C1', owner: 'Johannes Larson Nyberg', license: 'racing' },
    { startNumber: '23', carModel: 'Citroën C1', owner: 'Kjetil Stenberg', license: 'racing' },
    { startNumber: '24', carModel: 'Toyota Aygo', owner: 'Martin Larsen', license: 'racing' },
    { startNumber: '27', carModel: 'Citroën C1', owner: 'Heine Pedersen', license: 'racing' },
    { startNumber: '29', carModel: 'Citroën C1', owner: 'Thomas Nielsen', license: 'racing' },
    { startNumber: '33', carModel: 'Citroën C1', owner: 'Roy Stubberud', license: 'racing' },
    { startNumber: '34', owner: 'Eirik Halvorsen', license: 'racing' },
    { startNumber: '35', carModel: 'Toyota Aygo', owner: 'Sigbjørn Mælum', license: 'racing' },
    { startNumber: '37', carModel: 'Citroën C1', owner: 'Harald Høgby Matihsen', license: 'racing' },
    { startNumber: '38', carModel: 'Citroën C1', owner: 'Lars Petter Ulveset', license: 'racing' },
    { startNumber: '41', carModel: 'Toyota Aygo', owner: 'Torben Øvstebø', license: 'racing' },
    { startNumber: '42', carModel: 'Toyota Aygo', owner: 'Jesper Reinertsen', license: 'racing' },
    { startNumber: '43', carModel: 'Toyota Aygo', owner: 'Imre Verdal', license: 'racing' },
    { startNumber: '44', carModel: 'Peugeot 107', owner: 'Yngve Kristiansen', license: 'racing' },
    { startNumber: '46', carModel: 'Citroën C1', owner: 'Thomas Berg', license: 'racing' },
    { startNumber: '47', carModel: 'Peugeot 107', owner: 'Jarl Nilsen', license: 'racing' },
    { startNumber: '52', owner: 'Ådne Baer-Olsen', license: 'racing' },
    { startNumber: '53', carModel: 'Toyota Aygo', owner: 'Loke Verdal', license: 'racing' },
    { startNumber: '54', carModel: 'Toyota Aygo', owner: 'Steinar Halsteinrud', license: 'racing' },
    { startNumber: '55', carModel: 'Citroën C1', owner: 'Oddvar Bjorland', license: 'racing' },
    { startNumber: '56', carModel: 'Citroën C1', owner: 'Marie Peelen', license: 'racing' },
    { startNumber: '59', carModel: 'Toyota Aygo', owner: 'Matteo Lindh', license: 'racing' },
    { startNumber: '63', carModel: 'Citroën C1', owner: 'Jan Verdal', license: 'racing' },
    { startNumber: '64', carModel: 'Citroën C1', owner: 'Vidar Sulland', license: 'racing' },
    { startNumber: '66', carModel: 'Citroën C1', owner: 'Steffen Skustad', license: 'racing' },
    { startNumber: '67', carModel: 'Citroën C1', owner: 'Ståle Kristoffersen', license: 'racing' },
    { startNumber: '69', carModel: 'Citroën C1', owner: 'Patric Vuccino', license: 'racing' },
    { startNumber: '76', carModel: 'Citroën C1', owner: 'Jon Renstrøm', license: 'racing' },
    { startNumber: '77', carModel: 'Citroën C1', owner: 'Henning Kvål', license: 'racing' },
    { startNumber: '81', carModel: 'Citroën C1', owner: 'Andreas Lillerødvatn', license: 'racing' },
    { startNumber: '82', carModel: 'Toyota Aygo', owner: 'Ove Mossinge', license: 'racing' },
    { startNumber: '86', carModel: 'Toyota Aygo', owner: 'Yngve Kristiansen', license: 'racing', reserved: true },
    { startNumber: '88', carModel: 'Toyota Aygo', owner: 'Kristian Svendsen', license: 'racing' },
    { startNumber: '90', carModel: 'Citroën C1', owner: 'Odd Henriksen', license: 'kombi' },
    { startNumber: '91', carModel: 'Citroën C1', owner: 'Ståle Hovda', license: 'kombi' },
    { startNumber: '96', carModel: 'Citroën C1', owner: 'Lars Petter Rogstad', license: 'racing' },
    { startNumber: '98', owner: 'Joakim Sveen', license: 'racing' },
    { startNumber: '99', owner: 'Kristen Igland', license: 'racing' },
    { startNumber: '107', carModel: 'Peugeot 107', owner: 'Sondre Karlsen', license: 'racing' },
    { startNumber: '177', carModel: 'Citroën C1', owner: 'Gunnar Fadum', license: 'racing' },
    { startNumber: '200', carModel: 'Toyota Aygo', owner: 'Daniel Freitag', license: 'racing' },
    { startNumber: '316', carModel: 'Toyota Aygo', owner: 'Camilla Håheim', license: 'racing' },
    { startNumber: '366', carModel: 'Citroën C1', owner: 'Torjus Bjørklund', license: 'racing' },
    { startNumber: '444', carModel: 'Toyota Aygo', owner: 'Daniel Kosacki', license: 'racing' },
    { startNumber: '480', carModel: 'Citroën C1', owner: 'Tom Hensel', license: 'racing' },
    { startNumber: '507', carModel: 'Citroën C1', owner: 'Daniel Kroken', license: 'racing' },
    { startNumber: '888', owner: 'Andre Sætern', license: 'racing' },
    { startNumber: '911', carModel: 'Toyota Aygo', owner: 'Ståle Kristoffersen', license: 'racing' },
    { startNumber: '954', carModel: 'Toyota Aygo', owner: 'Yngve Kristiansen', license: 'racing' },
    { startNumber: '999', owner: 'Bjørn Aksel Morstøl Blystad', license: 'racing' },

    // Rallybiler
    { regNumber: 'PD 27331', carModel: 'Toyota Aygo', owner: 'Ståle Hovda', license: 'rally' },
    { regNumber: 'PP 84272', carModel: 'Citroën C1', owner: 'Birk August Larsen', license: 'rally' },
    { regNumber: 'AA 51465', carModel: 'Toyota Aygo', owner: 'Joakim Sveen', license: 'rally' },
    { regNumber: 'FT 30754', carModel: 'Citroën C1', owner: 'Rune Iversen', license: 'rally' },
    { regNumber: 'DL 83819', carModel: 'Toyota Aygo', owner: 'Kristian Svendsen', license: 'rally' },
    { regNumber: 'DN 47843', carModel: 'Citroën C1', owner: 'Ståle Hovda', license: 'rally' },
    { regNumber: 'RJ 60598', carModel: 'Peugeot 107', owner: 'Adrian Hegna', license: 'rally' },
    { regNumber: 'RJ 98001', carModel: 'Citroën C1', owner: 'Maren Fulsås', license: 'rally' },
    { regNumber: 'PP 71512', carModel: 'Peugeot 107', owner: 'Lars Brænna', license: 'rally' },
    { regNumber: 'ZH 17906', carModel: 'Toyota Aygo', owner: 'Thomas Johansen', license: 'kombi' },
    { regNumber: 'BR 89905', carModel: 'Toyota Aygo', owner: 'Olav Rune Fossmo', license: 'rally' },
    { regNumber: 'DL 74428', carModel: 'Toyota Aygo', owner: 'Tom Heitmann', license: 'rally' },
    { regNumber: 'AE 26102', carModel: 'Citroën C1', owner: 'Dan René Larsen', license: 'rally' },
    { regNumber: 'DP 19161', carModel: 'Toyota Aygo', owner: 'Joakim Sveen', license: 'rally' },
    { regNumber: 'RK 18497', carModel: 'Citroën C1', owner: 'KNA Stavanger', license: 'rally' },
    { regNumber: 'PP 90318', carModel: 'Citroën C1', owner: 'Per Stian Schulstad', license: 'rally' },
    { regNumber: 'AS 32259', carModel: 'Toyota Aygo', owner: 'Ståle Hovda', license: 'rally' },
    { regNumber: 'AJ 71600', carModel: 'Toyota Aygo', owner: 'Andreas Viksmoen', license: 'rally' },
    { regNumber: 'SU 88645', carModel: 'Toyota Aygo', owner: 'Odd Henriksen', license: 'rally' },
];
