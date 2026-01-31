import { Fragment } from 'react';
import { NavLink } from 'react-router';
import { DropDownArrow } from '../../assets/Icons';
import type { SideNavLink } from '../../lib/NavLinks';
import SubLinks from './SubLinks';

type MainLinkProps = {
    link: SideNavLink,
    showChildren: boolean,
    setShowChildren: () => void
};

const MainLink = ({ link, showChildren, setShowChildren }: MainLinkProps) => {
    return (
        <Fragment key={link.label}>
            <NavLink
                className='sidebar-link'
                to={link.to}
                onClick={() => setShowChildren()}>
                <div className='link-border'></div>
                <DropDownArrow className={'link-drop-arrow' + (showChildren ? ' expand' : '')} />
                {link.icon}
                {link.label}
            </NavLink>
            {showChildren
                ? <SubLinks links={link.children!} />
                : null}
        </Fragment>
    );
};

export default MainLink;