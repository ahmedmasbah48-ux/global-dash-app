interface IVille {
    id: number;
    ville: string;
    CP: string;
    paye: string;
}

const ville: IVille[] = [
    {
        id: 1,
        ville: "Paris",
        CP: "75000",
        paye: "France"
    },
    {
        id: 2,
        ville: "Madrid",
        CP: "28000",
        paye: "Spain"
    },
    {
        id: 3,
        ville: "New York",
        CP: "10001",
        paye: "USA"
    },
    {
        id: 4,
        ville: "Berlin",
        CP: "10115",
        paye: "Germany"
    },
    {
        id: 5,
        ville: "Rome",
        CP: "00100",
        paye: "Italy"
    }
];

export default ville;
