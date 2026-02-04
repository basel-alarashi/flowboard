import { Fragment, useState } from 'react';
import { NavLinks, type SideNavLinks, type SideNavLink } from '../lib/NavLinks';
import './styles/sidebar.css';
import { LogoIcon } from '../assets/Icons';
import MainLink from './components/MainLink';

const changeShowChildren = (links: SideNavLinks<SideNavLink | boolean>, key?: string, idx?: number) => {
    const newShowChildren: SideNavLinks<boolean> = {};
    Object.keys(links).forEach(k => {
        newShowChildren[k] = [];
        links[k].forEach((_, i) => {
            const c = key === k && i === idx;
            newShowChildren[k].push(c);
        });
    });
    return newShowChildren;
};

const Sidebar = () => {
    const [showChildren, setShowChildren] = useState<SideNavLinks<boolean>>(
        changeShowChildren(NavLinks)
    );

    return (
        <div className='sidebar-wrapper'>
            <div className='app-logo'>
                <LogoIcon style={{ width: 40, height: 40 }} />
                <span className='logo-text'>FlowBoard</span>
            </div>
            <nav className='links-area'>
                {Object.keys(NavLinks).map(key => (
                    <Fragment key={key}>
                        <span className='sidebar-link-category'>{key}</span>
                        {NavLinks[key].map((link, idx) => (
                            <MainLink
                                key={idx}
                                link={link}
                                showChildren={showChildren[key][idx]}
                                setShowChildren={() => setShowChildren(
                                    prev => changeShowChildren(prev, key, idx))
                                } />
                        ))}
                    </Fragment>
                ))}
            </nav>
            {/* <div className='app-logo'>
                <LogoIcon style={{ width: 40, height: 40 }} />
                <span className='logo-text'>FlowBoard</span>
            </div> */}
        </div>
    );
};

export default Sidebar;