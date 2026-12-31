// Throwaway drawing on members.html. Does More work better from the start edge
// (?variant=A) or the bottom (?variant=B) with the same grouped sidebar?
import {
  AppFrame,
  AppName,
  Container,
  Dialog,
  Dock,
  DockItem,
  Heading,
  Menu,
  MenuItem,
  Sidebar,
  SidebarItem,
  Stack,
  Text,
  Toaster,
  TopBar,
} from "@ezolu/inkframe-react";
import {
  BookOpenIcon,
  CalendarIcon,
  CarrotIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  ClipboardListIcon,
  EllipsisIcon,
  FenceIcon,
  SettingsIcon,
  SproutIcon,
  UsersIcon,
} from "@ezolu/inkframe-react/icons";
import {
  Fragment,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useLanguage, useWords } from "./language.ts";
import "./sidebar-prototype.css";

const words = {
  en: {
    more: "More",
    switch: "Switch garden",
    garden: "Garden",
    community: "Community",
    tasks: "Tasks",
    harvest: "Harvest",
    journal: "Journal",
    places: ["Willow Court", "North Meadow Community Garden and Orchard", "Mill Pond"],
  },
  ar: {
    more: "المزيد",
    switch: "تبديل الحديقة",
    garden: "الحديقة",
    community: "المجتمع",
    tasks: "المهام",
    harvest: "الحصاد",
    journal: "اليوميات",
    places: [
      "حديقة الصفصاف",
      "حديقة وبستان المروج الشمالية التعاونية للأحياء المجاورة",
      "بركة الطاحونة",
    ],
  },
  ur: {
    more: "مزید",
    switch: "باغ تبدیل کریں",
    garden: "باغ",
    community: "برادری",
    tasks: "کام",
    harvest: "فصل",
    journal: "روزنامچہ",
    places: ["بید کا باغ", "شمالی میدان کا مشترکہ باغ اور پھلوں کا باغیچہ", "چکی کا تالاب"],
  },
};

function subscribe(update: () => void) {
  parent.addEventListener("previewchange", update);
  return () => parent.removeEventListener("previewchange", update);
}

// The two previews share only the current destination and garden, in memory.
const selection = parent.document.documentElement.dataset;
function choose(key: "garden" | "section", value: string) {
  selection[key] = value;
  parent.dispatchEvent(new Event("previewchange"));
}

function GardenMenu({ current }: { current: number }) {
  const w = words[useLanguage()];
  const name = w.places[current];
  return (
    <div className="garden-menu">
      <Menu
        trigger={
          <button
            type="button"
            className="ink-sidebar-item garden-switch"
            aria-label={w.switch + " · " + name}
            title={name}
          >
            <FenceIcon />
            <span>{name}</span>
            <ChevronsUpDownIcon />
          </button>
        }
      >
        {w.places.map((place, index) => (
          <MenuItem
            key={place}
            aria-current={index === current || undefined}
            onClick={() => choose("garden", String(index))}
          >
            <span>{place}</span>
            {index === current && <CheckIcon />}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}

export function SidebarPrototype({ children }: { children: ReactNode }) {
  const t = useWords();
  const w = words[useLanguage()];
  const params = new URLSearchParams(useSyncExternalStore(subscribe, () => parent.location.search));
  const sheet = params.get("variant") === "B";
  const theme = params.get("theme") === "dark" ? "dark" : "light";
  const current = useSyncExternalStore(subscribe, () => selection.section ?? "members");
  const garden = useSyncExternalStore(subscribe, () => Number(selection.garden ?? 0));
  const [open, setOpen] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  const prefix = useId();

  useLayoutEffect(() => {
    document.documentElement.dataset.inkAppearance = theme;
  }, [theme]);
  // Start each comparison with More in view, opened from its real trigger.
  useLayoutEffect(() => {
    if (more.current?.checkVisibility()) {
      const close = document.querySelector<HTMLButtonElement>(
        ".garden-more[open] .ink-icon-button",
      );
      (close ?? more.current).focus({ preventScroll: true });
      setOpen(true);
    }
  }, [sheet]);

  const groups = [
    {
      heading: w.garden,
      links: [
        { id: "beds", title: t("Beds"), Icon: SproutIcon },
        { id: "visits", title: t("Visits"), Icon: CalendarIcon },
        { id: "tasks", title: w.tasks, Icon: ClipboardListIcon },
        { id: "harvest", title: w.harvest, Icon: CarrotIcon },
        { id: "journal", title: w.journal, Icon: BookOpenIcon },
      ],
    },
    {
      heading: w.community,
      links: [
        { id: "members", title: t("Members"), Icon: UsersIcon },
        { id: "settings", title: t("Settings"), Icon: SettingsIcon },
      ],
    },
  ];
  const links = groups.flatMap((group) => group.links);
  const dock = links.slice(0, 3);
  const page = links.find((link) => link.id === current)!;
  function destination(id: string) {
    return {
      href: "#" + id,
      current: id === current,
      onClick(event: React.MouseEvent<HTMLAnchorElement>) {
        event.preventDefault();
        choose("section", id);
        setOpen(false);
      },
    };
  }
  function sections(rest: boolean) {
    return (
      <nav className="ink-sidebar-nav garden-groups" aria-label={rest ? w.more : t("Main")}>
        {groups.map(({ heading, links }, index) => {
          const items = links.filter((link) => !rest || !dock.includes(link));
          const id = prefix + (rest ? "phone" : "desk") + index;
          return (
            items.length > 0 && (
              <Fragment key={id}>
                <h2 id={id}>{heading}</h2>
                <ul role="list" aria-labelledby={id}>
                  {items.map(({ id, title, Icon }) => (
                    <SidebarItem key={id} {...destination(id)}>
                      <Icon />
                      {title}
                    </SidebarItem>
                  ))}
                </ul>
              </Fragment>
            )
          );
        })}
      </nav>
    );
  }

  return (
    <Toaster label={t("Notifications")} dismissLabel={t("Dismiss")}>
      <AppFrame
        skipLabel={t("Skip to content")}
        sidebar={
          <Sidebar>
            <AppName>Tansy Lane</AppName>
            <GardenMenu current={garden} />
            {sections(false)}
          </Sidebar>
        }
        topBar={
          <TopBar>
            <AppName>Tansy Lane</AppName>
          </TopBar>
        }
        dock={
          <Dock aria-label={t("Main")}>
            {dock.map(({ id, title, Icon }) => (
              <DockItem key={id} {...destination(id)}>
                <Icon />
                {title}
              </DockItem>
            ))}
            <li>
              <button
                ref={more}
                type="button"
                className="ink-dock-item"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-current={!dock.includes(page) || undefined}
                onClick={(event) => {
                  event.currentTarget.focus();
                  setOpen(true);
                }}
              >
                <EllipsisIcon />
                {w.more}
              </button>
            </li>
          </Dock>
        }
      >
        <Container size="wide">
          {current === "members" ? (
            children
          ) : (
            <Stack>
              <Heading level={1}>{page.title}</Heading>
              <Text tone="muted">{w.places[garden]}</Text>
            </Stack>
          )}
        </Container>
      </AppFrame>
      <Dialog
        className="garden-more"
        title={w.more}
        closeLabel={t("Close")}
        placement={sheet ? "bottom" : "start"}
        open={open}
        onOpenChange={setOpen}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <Sidebar render={<div />}>
          <GardenMenu current={garden} />
          {sections(true)}
        </Sidebar>
      </Dialog>
    </Toaster>
  );
}
