export interface Logininterface{
    email:string;
    senha:string;
}

export interface loginRetornoInterface extends Logininterface{
    mensagem:string;
    token?:string;
}
