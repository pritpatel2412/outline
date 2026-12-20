import { createMemoryHistory } from "history";
import { Provider } from "mobx-react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Router } from "react-router-dom";
import useBuildTheme from "./useBuildTheme";

function Harness() {
  const theme = useBuildTheme();
  return (
    <div data-dark={String(theme.isDark)} data-background={theme.background} />
  );
}

describe("useBuildTheme", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeAll(() => {
    Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  });

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const render = () => {
    const history = createMemoryHistory({ initialEntries: ["/doc/test"] });
    const rootStore = {
      ui: {
        resolvedTheme: "dark",
        setThemeOverride: vi.fn(),
      },
    };

    act(() =>
      root.render(
        <Provider rootStore={rootStore}>
          <Router history={history}>
            <Harness />
          </Router>
        </Provider>
      )
    );
  };

  it("synchronously switches to light theme on beforeprint and restores on afterprint", () => {
    render();

    const element = container.firstElementChild;
    expect(element?.getAttribute("data-dark")).toBe("true");

    act(() => {
      window.dispatchEvent(new Event("beforeprint"));
      expect(container.firstElementChild?.getAttribute("data-dark")).toBe(
        "false"
      );
      expect(container.firstElementChild?.getAttribute("data-background")).toBe(
        "#FFFFFF"
      );
    });

    act(() => {
      window.dispatchEvent(new Event("afterprint"));
    });

    expect(container.firstElementChild?.getAttribute("data-dark")).toBe("true");
  });
});
