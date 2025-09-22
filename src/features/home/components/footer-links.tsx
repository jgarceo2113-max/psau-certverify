import type { NavigationLinks } from "../constants";

interface FooterLinksProps {
  title: string;
  items: Array<NavigationLinks>;
  external?: boolean;
}

const FooterLinks = ({ title, items, external = false }: FooterLinksProps) => (
  <div className="flex flex-col gap-y-3">
    <p className="font-bold">{title}</p>
    <nav className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon }) => (
        <a
          key={href}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className="group flex w-fit items-center space-x-3 opacity-80 hover:opacity-100"
        >
          <Icon className="size-4" />
          <span className="transition-[font-weight] group-hover:font-semibold">
            {label}
          </span>
        </a>
      ))}
    </nav>
  </div>
);

export { FooterLinks };
