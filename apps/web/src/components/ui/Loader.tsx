import { LoaderIllustration } from "../../assets/Icons";
import '../styles/loader.css';

type LoaderProps = { size?: number, color?: string };

const Loader = ({ size = 40, color = 'var(--black-100)' }: LoaderProps) => {
    const style = { width: size, height: size, color };
    return (
        <div className="loader" style={style}>
            <LoaderIllustration style={style} />
        </div>
    );
};

export default Loader;