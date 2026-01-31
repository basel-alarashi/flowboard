import type { ReactNode } from "react";

type NavLink = {
    to: string;
    label: string;
    icon?: ReactNode;
    children?: NavLink[];
};

type NavLinks = {
    dashboards: NavLink[];
    pages: NavLink[];
};

export const navLinks: NavLinks = {
    dashboards: [],
    pages: [
        {
            to: '/boards',
            label: 'Boards',
            children: [
                {
                    to: '/boards/new',
                    label: 'Create Board',
                }
            ]
        }
    ],
};