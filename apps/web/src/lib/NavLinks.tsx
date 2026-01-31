import type { ReactNode } from "react";
import { ShowIcon } from '../assets/Icons';

export type SideNavLink = {
    to: string;
    label: string;
    icon?: ReactNode;
    children?: SideNavLink[];
};

export type SideNavLinks<T> = {
    [key: string]: T[];
};

export const NavLinks: SideNavLinks<SideNavLink> = {
    dashboards: [
        {
            to: '/dashboard',
            label: 'Dashboard',
            icon: <ShowIcon className="header-icon" />,
            children: [
                {
                    to: '/dashboard/new',
                    label: 'Create Dashboard',
                }
            ]
        }
    ],
    pages: [
        {
            to: '/boards',
            label: 'Boards',
            icon: <ShowIcon className="header-icon" />,
            children: [
                {
                    to: '/boards/new',
                    label: 'Create Board',
                }
            ]
        }
    ],
};