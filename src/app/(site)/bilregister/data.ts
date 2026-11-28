export type CarModel = 'Citroën C1' | 'Peugeot 107' | 'Toyota Aygo';

export interface CarEntry {
    startNumber: string;
    carModel?: CarModel;
    owner?: string;
}

// Bilregister for bygde B-Zero-biler i Norge.
// Legg til, endre eller fjern linjer direkte i denne listen (sorteres automatisk etter startnummer).
export const cars: CarEntry[] = [
    { startNumber: '2', carModel: 'Toyota Aygo', owner: 'Gunnar Fadum' },
    { startNumber: '3', carModel: 'Citroën C1', owner: 'Alf Peelen' },
    { startNumber: '4', carModel: 'Citroën C1', owner: 'Gunnar Fadum' },
    { startNumber: '6', carModel: 'Toyota Aygo', owner: 'Arild Andersen' },
    { startNumber: '7', carModel: 'Citroën C1', owner: 'Roger Iversen' },
    { startNumber: '12' },
    { startNumber: '15', carModel: 'Peugeot 107', owner: 'Gunnar Fadum' },
    { startNumber: '21', carModel: 'Citroën C1', owner: 'Rune Iversen' },
    { startNumber: '22', carModel: 'Citroën C1', owner: 'Johannes Larson Nyberg' },
    { startNumber: '23', carModel: 'Citroën C1', owner: 'Kjetil Stenberg' },
    { startNumber: '24', carModel: 'Toyota Aygo', owner: 'Martin Larsen' },
    { startNumber: '27', carModel: 'Citroën C1', owner: 'Heine Pedersen' },
    { startNumber: '29', carModel: 'Citroën C1', owner: 'Thomas Nielsen' },
    { startNumber: '33', carModel: 'Citroën C1', owner: 'Roy Stubberud' },
    { startNumber: '34', owner: 'Eirik Halvorsen' },
    { startNumber: '37', carModel: 'Citroën C1', owner: 'Harald Høgby Matihsen' },
    { startNumber: '38', carModel: 'Citroën C1', owner: 'Lars Petter Ulveset' },
    { startNumber: '41', carModel: 'Toyota Aygo', owner: 'Torben Øvstebø' },
    { startNumber: '42', carModel: 'Toyota Aygo', owner: 'Jesper Reinertsen' },
    { startNumber: '44', carModel: 'Peugeot 107', owner: 'Yngve Kristiansen' },
    { startNumber: '46', carModel: 'Citroën C1', owner: 'Thomas Berg' },
    { startNumber: '47', carModel: 'Peugeot 107', owner: 'Jarl Nilsen' },
    { startNumber: '52', owner: 'Ådne Baer-Olsen' },
    { startNumber: '54', carModel: 'Toyota Aygo', owner: 'Steinar Halsteinrud' },
    { startNumber: '55', carModel: 'Citroën C1', owner: 'Oddvar Bjorland' },
    { startNumber: '56', carModel: 'Citroën C1', owner: 'Marie Peelen' },
    { startNumber: '59', carModel: 'Toyota Aygo', owner: 'Matteo Lindh' },
    { startNumber: '63', carModel: 'Citroën C1', owner: 'Jan Verdal' },
    { startNumber: '64', carModel: 'Citroën C1', owner: 'Vidar Sulland' },
    { startNumber: '66', carModel: 'Citroën C1', owner: 'Steffen Skustad' },
    { startNumber: '67', carModel: 'Citroën C1', owner: 'Ståle Kristoffersen' },
    { startNumber: '69', carModel: 'Citroën C1', owner: 'Patric Vuccino' },
    { startNumber: '76', carModel: 'Citroën C1', owner: 'Jon Renstrøm' },
    { startNumber: '77', carModel: 'Citroën C1', owner: 'Henning Kvål' },
    { startNumber: '82', carModel: 'Toyota Aygo', owner: 'Ove Mossinge' },
    { startNumber: '88', carModel: 'Toyota Aygo', owner: 'Gunnar Fadum' },
    { startNumber: '90', carModel: 'Citroën C1', owner: 'Odd Henriksen' },
    { startNumber: '91', carModel: 'Citroën C1', owner: 'Ståle Hovda' },
    { startNumber: '96', carModel: 'Citroën C1', owner: 'Lars Petter Rogstad' },
    { startNumber: '107', carModel: 'Peugeot 107', owner: 'Sondre Karlsen' },
    { startNumber: '177', carModel: 'Citroën C1', owner: 'Gunnar Fadum' },
    { startNumber: '200', carModel: 'Toyota Aygo', owner: 'Daniel Freitag' },
    { startNumber: '316', carModel: 'Toyota Aygo', owner: 'Camilla Håheim' },
    { startNumber: '366', carModel: 'Citroën C1', owner: 'Torjus Bjørklund' },
    { startNumber: '444', carModel: 'Toyota Aygo', owner: 'Daniel Kosacki' },
    { startNumber: '480', carModel: 'Citroën C1', owner: 'Tom Hensel' },
    { startNumber: '507', carModel: 'Citroën C1', owner: 'Daniel Kroken' },
    { startNumber: '911', carModel: 'Toyota Aygo', owner: 'Ståle Kristoffersen' },
    { startNumber: '954', carModel: 'Toyota Aygo', owner: 'Yngve Kristiansen' },
];
