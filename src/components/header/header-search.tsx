import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

/** Search box. Wide screens show the field, narrow ones only an icon button. */
export function HeaderSearch() {
  return (
    <>
      <InputGroup className="hidden h-10 w-60 rounded-full border-0 bg-secondary xl:flex dark:bg-secondary">
        <InputGroupAddon className="pl-3">
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="ค้นหาบน fookbace"
          aria-label="ค้นหา"
        />
      </InputGroup>

      <Button
        variant="secondary"
        size="icon"
        aria-label="ค้นหา"
        className="size-10 rounded-full xl:hidden [&_svg:not([class*='size-'])]:size-5"
      >
        <Search />
      </Button>
    </>
  );
}
