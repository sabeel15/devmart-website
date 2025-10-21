import { it, expect, describe, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
//to make the links work in the Header component we need to wrap HomePage component
//into a router. In our project the App component is wrapped in a BrowserRouter.
import { MemoryRouter } from "react-router";
import { userEvent } from "@testing-library/user-event";
import axios from "axios";
import { HomePage } from "./HomePage";

// this is used to mock the axios.get() implementation
vi.mock("axios");

describe("HomePage component", () => {
  let loadCart;
  let user;
  let search;

  beforeEach(() => {
    loadCart = vi.fn();
    search = "";
    user = userEvent.setup();

    axios.get.mockImplementation(async (urlPath) => {
      if (
        urlPath === `/api/products?search=${search}` ||
        urlPath === "/api/products"
      ) {
        return {
          data: [
            {
              id: "e43638ce-6aa0-4b85-b27f-e1d07eb678c6",
              image: "images/products/athletic-cotton-socks-6-pairs.jpg",
              name: "Black and Gray Athletic Cotton Socks - 6 Pairs",
              rating: {
                stars: 4.5,
                count: 87,
              },
              priceCents: 1090,
              keywords: ["socks", "sports", "apparel"],
            },
            {
              id: "15b6fc6f-327a-4ec4-896f-486349e85a3d",
              image: "images/products/intermediate-composite-basketball.jpg",
              name: "Intermediate Size Basketball",
              rating: {
                stars: 4,
                count: 127,
              },
              priceCents: 2095,
              keywords: ["sports", "basketballs"],
            },
          ],
        };
      }
    });
  });

  it("displays the products correctly", async () => {
    render(
      <MemoryRouter>
        <HomePage cart={[]} loadCart={loadCart} />
      </MemoryRouter>
    );
    // here findAllByTestId will wait until the useEffect will run and get the products unlike
    // getAllByTestId will gives an error
    const productContainers = await screen.findAllByTestId("product-container");

    expect(productContainers.length).toBe(2);
    expect(
      // within is used to search with in an element
      within(productContainers[0]).getByText(
        "Black and Gray Athletic Cotton Socks - 6 Pairs"
      )
    ).toBeInTheDocument();

    expect(
      within(productContainers[1]).getByTestId("product-rating-stars-image")
    ).toHaveAttribute("src", "images/ratings/rating-40.png");
  });

  it("Do all the add to cart button works properly", async () => {
    render(
      <MemoryRouter>
        <HomePage cart={[]} loadCart={loadCart} />
      </MemoryRouter>
    );

    const productContainers = await screen.findAllByTestId("product-container");

    const quantitySelector1 = within(productContainers[0]).getByTestId(
      "product-quantity-container"
    );
    await user.selectOptions(quantitySelector1, "2");
    const addToCartButton1 = within(productContainers[0]).getByTestId(
      "add-to-cart-button"
    );
    await user.click(addToCartButton1);

    const quantitySelector2 = within(productContainers[1]).getByTestId(
      "product-quantity-container"
    );
    await user.selectOptions(quantitySelector2, "3");
    const addToCartButton2 = within(productContainers[1]).getByTestId(
      "add-to-cart-button"
    );
    await user.click(addToCartButton2);

    expect(axios.post).toHaveBeenNthCalledWith(1, "/api/cart-items", {
      productId: "e43638ce-6aa0-4b85-b27f-e1d07eb678c6",
      quantity: 2,
    });
    expect(axios.post).toHaveBeenNthCalledWith(2, "/api/cart-items", {
      productId: "15b6fc6f-327a-4ec4-896f-486349e85a3d",
      quantity: 3,
    });
    expect(loadCart).toHaveBeenCalledTimes(2);
  });
});
