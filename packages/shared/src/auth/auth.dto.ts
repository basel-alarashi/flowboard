export interface LoginRequestDTO {
    email: string;
    password: string;
};

export interface RegisterRequestDTO {
    email: string;
    name: string;
    password: string;
};
export interface AuthResponseDTO<T> {
    user: T;
    accessToken: string;
    refreshToken: string;
};