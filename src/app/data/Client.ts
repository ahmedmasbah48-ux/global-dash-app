interface IClient {
    id: number;
    nomPerson: string;
    RS: string;
    adress: string;
    email: string;
    tel: string;
    password: string;
    etat: string;
    createdAt: string;
    image: string;
    ville: string;
}

const client: IClient[] = [
    {
    id: 1,
    nomPerson: 'Max Smith',
    RS: 'text',
    adress: 'Boulevard Al Maqdis, Oujda',
    email: 'johndoe@example.com',
    tel: '044 3276 454 935',
    password: 'password',
    etat: 'acitve',
    createdAt: '02/05/2023',
    image: 'img',
    ville: 'text'
},

{
    id: 2,
    nomPerson: 'Emma Watson',
    RS: 'text',
    adress: '1234 Main Street, London',
    email: 'emmawatson@example.com',
    tel: '555-1234',
    password: 'password',
    etat: 'acitve',
    createdAt: '02/05/2023',
    image: 'img',
    ville: 'text'
},
{
    id: 3,
    nomPerson: 'John Doe',
    RS: 'text',
    adress: '456 1st Avenue, New York',
    email: 'johndoe@example.com',
    tel: '555-1234',
    password: 'password',
    etat: 'acitve',
    createdAt: '02/05/2023',
    image: 'img',
    ville: 'text'
},
{
    id: 4,
    nomPerson: 'Jane Doe',
    RS: 'text',
    adress: '789 2nd Street, San Francisco',
    email: 'janedoe@example.com',
    tel: '555-1234',
    password: 'password',
    etat: 'acitve',
    createdAt: '02/05/2023',
    image: 'img',
    ville: 'text'
},
{
    id: 5,
    nomPerson: 'Bob Smith',
    RS: 'text',
    adress: '10 Downing Street, London',
    email: 'bobsmith@example.com',
    tel: '555-1234',
    password: 'password',
    etat: 'acitve',
    createdAt: '02/05/2023',
    image: 'img',
    ville: 'text'
},
]
export default client;
