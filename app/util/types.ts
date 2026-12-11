export type Question = {
    id: string,
    question: string,
    answer: string,
    points: number,
    clicked?: boolean,
}

export type Category = {
    header: string,
    questions: Question[]
}

export type Board = {
    name: string,
    categories: Category[]
}

export type Team = {
    name: string,
    password: string,
    points: number,
}

export enum WebsocketMsg {
    RESETQUESTION = 'resetQuestion',
    OPENQUESTION = 'openQuestion',
    RIGHT = 'right',
    WRONG = 'wrong',
    SHOWANSWER = 'showAnswer',
    BUZZED = 'buzzed',
}
