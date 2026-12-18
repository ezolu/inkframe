import type { ReactElement } from "react";
import { bannerClasses, message, type MessageProps } from "../../message.tsx";

export type BannerProps = MessageProps;

/** Says what concerns the whole app, such as a trial that ends, across the top of the page. */
export function Banner(props: BannerProps): ReactElement {
  return message(bannerClasses, props);
}
