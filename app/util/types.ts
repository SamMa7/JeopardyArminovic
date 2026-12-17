export type Question = {
    id: string,
    question: string,
    answer: string,
    points: number,
    clicked?: boolean,
    category: string,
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
    points: number,
}

export enum WebsocketMsg {
    RESETQUESTION = 'resetQuestion',
    OPENQUESTION = 'openQuestion',
    ANSWERED = 'answered',
    SHOWANSWER = 'showAnswer',
    BUZZED = 'buzzed',
    CONNECT= 'connected',
    DISCONNECT = 'disconnected',
}

export type errorType = 'username' | 'password' | 'booth' | 'server';
