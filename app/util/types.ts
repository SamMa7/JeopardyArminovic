export type Question = {
    id: string,
    question: string,
    answer: string,
    points: string,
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
    MINUS = 'minus',
    PLUS = 'plus',
    CHANGEBOARD = 'changeBoard',
    RESETPOINTS = 'resetPoints',
    RESETQUESTION = 'resetQuestion',
    OPENQUESTION = 'openQuestion',
    RIGHT = 'right',
    WRONG = 'wrong',
    SHOWANSWER = 'showAnswer',
    SETQUESTION = 'setQuestion',
}
