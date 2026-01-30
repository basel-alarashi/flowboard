import type React from "react";
import { useNavigate } from "react-router";

const Home = () => {
    const navigate = useNavigate();

    const clickHandler = (e: React.MouseEvent) => {
        const target = e.target as HTMLInputElement;
        navigate(`/${target.id}`);
    };

    return (
        <form style={{ width: 'var(--wide-form-width)', gap: 'var(--padding-4)' }} onSubmit={(e) => e.preventDefault()}>
            <h1>Welcome to FlowBoard</h1>
            <div className="form-item">
                <label htmlFor="login">If you already have an account:</label>
                <input id="login" type="submit" value='Login' onClick={clickHandler} />
            </div>
            <div className="form-item">
                <label htmlFor="register">If you don't have an account:</label>
                <input id="register" type="submit" value='Register' onClick={clickHandler} />
            </div>
        </form>
    );
};

export default Home;