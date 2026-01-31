import { Fragment, useState } from 'react';
import { NavLinks, type SideNavLinks } from '../lib/NavLinks';
import './sidebar.css';
import { DropDownArrow, LogoIcon } from '../assets/Icons';
import { NavLink } from 'react-router';

const Sidebar = () => {
    const [showChildren, setShowChildren] = useState<SideNavLinks<boolean>>(() => {
        const newShowChildren: SideNavLinks<boolean> = {};
        Object.keys(NavLinks).forEach(key => {
            newShowChildren[key] = [];
            NavLinks[key].forEach(() => {
                newShowChildren[key].push(false);
            });
        });
        return newShowChildren;
    });

    console.log(showChildren);

    return (
        <nav className='sidebar-wrapper'>
            <div className='app-logo'>
                <LogoIcon style={{ width: 40, height: 40 }} />
                <span className='logo-text'>FlowBoard</span>
            </div>
            <div className='links-area'>
                {Object.keys(NavLinks).map(key => (
                    <Fragment key={key}>
                        <span className='sidebar-link-category'>{key}</span>
                        {NavLinks[key].map((link, idx) => (
                            <Fragment key={link.label}>
                                <NavLink className='sidebar-link' to={link.to} onClick={
                                    () => setShowChildren(prev => {
                                        const newShowChildren: SideNavLinks<boolean> = {};
                                        Object.keys(prev).forEach(k => {
                                            newShowChildren[k] = [];
                                            prev[k].forEach((_, i) => {
                                                newShowChildren[k].push(key === k && i === idx);
                                            });
                                        });
                                        return newShowChildren;
                                    })
                                }>
                                    <div className='link-border'></div>
                                    <DropDownArrow className={'link-drop-arrow' + (showChildren[key][idx] ? ' expand' : '')} />
                                    {link.icon}
                                    {link.label}
                                </NavLink>
                                {showChildren[key][idx]
                                    ? (link.children?.length ? link.children : []).map(child => (
                                        <NavLink className='sidebar-sub-link' to={child.to}>{child.label}</NavLink>
                                    ))
                                    : null}
                            </Fragment>
                        ))}
                    </Fragment>
                ))}
            </div>
        </nav>
    );
};

export default Sidebar;