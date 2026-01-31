import type { SideNavLink } from '../../lib/NavLinks';
import { NavLink } from 'react-router-dom';

const SubLinks = ({ links }: { links: SideNavLink[] }) => {
    return (
        (links?.length ? links : []).map(link => (
            <NavLink className='sidebar-sub-link' to={link.to} key={link.label}>
                {link.label}
            </NavLink>
        ))
    );
};

export default SubLinks;