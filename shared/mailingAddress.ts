import { PARENT_PUBLIC_NAME } from "./claims";
import { SITE_CONFIG } from "./siteConfig";

// Mail only. Never use this address for business location schema, maps or verification.
export const PUBLISH_MAILING_ADDRESS = false;

export const MAILING_ADDRESS = PUBLISH_MAILING_ADDRESS
  ? {
      recipient: PARENT_PUBLIC_NAME,
      street: "800 W Main Street, Suite 1460",
      city: SITE_CONFIG.address.city,
      state: SITE_CONFIG.address.state,
      postalCode: SITE_CONFIG.address.postalCode,
    }
  : null;
