import React, { useState, useEffect } from "react";
import { useVoiceCommands } from "@/contexts/VoiceCommandContext";
import { useCart } from "@/contexts/CartContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Slider } from "@/components/ui/slider";
import {
  Search,
  ShoppingCart,
  Filter,
  SlidersHorizontal,
  Heart,
  Star,
  Plus,
  Minus,
  ChevronDown,
} from "lucide-react";
import Cart from "./Cart";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import Header from "../layout/Header";
import Footer from "../layout/Footer";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
  description: string;
  inStock: boolean;
  featured?: boolean;
  discountPercentage?: number;
}

const MarketplacePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // Voice command integration
  const { registerCommands, speak } = useVoiceCommands();

  // Cart integration
  const { addItem, getCartCount, getCartTotal } = useCart();

  // Sample product data
  const products: Product[] = [
    {
      id: "1",
      name: "Premium Waste Bin",
      price: 89.99,
      image:
        "https://images.unsplash.com/photo-1610492219843-0f0a08af1987?w=400&q=80",
      category: "Waste Management",
      rating: 4.5,
      reviewCount: 128,
      description:
        "High-quality waste bin with separate compartments for recycling.",
      inStock: true,
      featured: true,
    },
    {
      id: "2",
      name: "Compost Starter Kit",
      price: 49.99,
      image:
        "https://images.unsplash.com/photo-1621798751715-61d697b001a0?w=400&q=80",
      category: "Composting",
      rating: 4.2,
      reviewCount: 75,
      description: "Everything you need to start composting at home.",
      inStock: true,
      discountPercentage: 10,
    },
    {
      id: "3",
      name: "Recycling Separator",
      price: 34.99,
      image:
        "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&q=80",
      category: "Recycling",
      rating: 3.9,
      reviewCount: 42,
      description: "Easily separate different recyclable materials.",
      inStock: true,
    },
    {
      id: "4",
      name: "Garden Tool Set",
      price: 79.99,
      image:
        "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400&q=80",
      category: "Gardening",
      rating: 4.7,
      reviewCount: 93,
      description: "Complete set of tools for garden maintenance.",
      inStock: true,
      featured: true,
    },
    {
      id: "5",
      name: "Eco-Friendly Cleaning Kit",
      price: 59.99,
      image:
        "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80",
      category: "Cleaning",
      rating: 4.4,
      reviewCount: 67,
      description: "Environmentally friendly cleaning products for your home.",
      inStock: true,
    },
    {
      id: "6",
      name: "Water Conservation System",
      price: 129.99,
      image:
        "https://images.unsplash.com/photo-1527100673774-cce25eafaf7f?w=400&q=80",
      category: "Water Management",
      rating: 4.8,
      reviewCount: 31,
      description:
        "Save water with this advanced home water management system.",
      inStock: false,
    },
    {
      id: "7",
      name: "Solar-Powered Outdoor Light",
      price: 45.99,
      image:
        "https://images.unsplash.com/photo-1617465780014-995e8c8742a7?w=400&q=80",
      category: "Energy",
      rating: 4.1,
      reviewCount: 54,
      description: "Illuminate your garden with solar-powered lights.",
      inStock: true,
      discountPercentage: 15,
    },
    {
      id: "8",
      name: "Biodegradable Trash Bags",
      price: 19.99,
      image:
        "https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?w=400&q=80",
      category: "Waste Management",
      rating: 4.3,
      reviewCount: 112,
      description: "Pack of 100 biodegradable trash bags.",
      inStock: true,
    },
  ];

  // Categories derived from products
  const categories = Array.from(
    new Set(products.map((product) => product.category)),
  );

  // Filter products based on search, category, and price range
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "" || product.category === selectedCategory;
    const matchesPriceRange =
      product.price >= priceRange[0] && product.price <= priceRange[1];

    return matchesSearch && matchesCategory && matchesPriceRange;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low-high":
        return a.price - b.price;
      case "price-high-low":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "newest":
        return parseInt(b.id) - parseInt(a.id);
      case "featured":
      default:
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    }
  });

  // Pagination
  const productsPerPage = 6;
  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage,
  );

  // Register enhanced voice commands for marketplace
  useEffect(() => {
    registerCommands([
      {
        command: "search for *",
        action: (searchTerm) => {
          setSearchQuery(searchTerm);
          speak(`Searching for ${searchTerm}`);
        },
        description: "Search for specific products",
      },
      {
        command: "clear search",
        action: () => {
          setSearchQuery("");
          speak("Search cleared");
        },
        description: "Clear the search query",
      },
      {
        command: "view cart",
        action: () => {
          setCartOpen(true);
          speak(`Opening cart with ${getCartCount()} items`);
        },
        description: "Open shopping cart",
      },
      {
        command: "checkout",
        action: () => {
          if (getCartCount() > 0) {
            setCartOpen(true);
            speak("Opening cart for checkout");
          } else {
            speak("Your cart is empty");
          }
        },
        description: "Proceed to checkout",
      },
      {
        command: "filter by category",
        action: () => {
          speak(
            "Which category would you like to filter by? Available categories are: " +
              categories.join(", "),
          );
        },
        description: "Filter products by category",
      },
      {
        command: "show all categories",
        action: () => {
          setSelectedCategory("");
          speak("Showing all categories");
        },
        description: "Show products from all categories",
      },
      {
        command: "sort by price low to high",
        action: () => {
          setSortBy("price-low-high");
          speak("Sorting products by price, low to high");
        },
        description: "Sort products by price, lowest first",
      },
      {
        command: "sort by price high to low",
        action: () => {
          setSortBy("price-high-low");
          speak("Sorting products by price, high to low");
        },
        description: "Sort products by price, highest first",
      },
      {
        command: "sort by rating",
        action: () => {
          setSortBy("rating");
          speak("Sorting products by highest rating");
        },
        description: "Sort products by highest rating",
      },
      {
        command: "sort by newest",
        action: () => {
          setSortBy("newest");
          speak("Sorting products by newest first");
        },
        description: "Sort products by newest first",
      },
      {
        command: "show featured products",
        action: () => {
          setSortBy("featured");
          speak("Showing featured products");
        },
        description: "Show featured products first",
      },
      {
        command: "open filters",
        action: () => {
          setFiltersOpen(true);
          speak("Filters opened");
        },
        description: "Open the filters panel",
      },
      {
        command: "close filters",
        action: () => {
          setFiltersOpen(false);
          speak("Filters closed");
        },
        description: "Close the filters panel",
      },
      {
        command: "reset filters",
        action: () => {
          setSearchQuery("");
          setSelectedCategory("");
          setPriceRange([0, 500]);
          setSortBy("featured");
          speak("All filters have been reset");
        },
        description: "Reset all filters to default",
      },
      {
        command: "next page",
        action: () => {
          if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
            speak(`Going to page ${currentPage + 1} of ${totalPages}`);
          } else {
            speak("You are already on the last page");
          }
        },
        description: "Go to the next page of products",
      },
      {
        command: "previous page",
        action: () => {
          if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
            speak(`Going to page ${currentPage - 1} of ${totalPages}`);
          } else {
            speak("You are already on the first page");
          }
        },
        description: "Go to the previous page of products",
      },
    ]);

    // Register category-specific commands
    categories.forEach((category) => {
      registerCommands([
        {
          command: `show ${category.toLowerCase()}`,
          action: () => {
            setSelectedCategory(category);
            speak(`Showing ${category} products`);
          },
          description: `Filter to show only ${category} products`,
        },
      ]);
    });

    // Register product-specific commands for adding to cart
    paginatedProducts.forEach((product) => {
      registerCommands([
        {
          command: `add ${product.name.toLowerCase()} to cart`,
          action: () => {
            if (product.inStock) {
              addItem(product);
              speak(`Added ${product.name} to your cart`);
            } else {
              speak(`Sorry, ${product.name} is out of stock`);
            }
          },
          description: `Add ${product.name} to your shopping cart`,
        },
      ]);
    });

    // Announce page load
    speak(
      "Marketplace page loaded. You can search for products, filter by category, or sort products using voice commands.",
    );
  }, [
    registerCommands,
    speak,
    categories,
    paginatedProducts,
    currentPage,
    totalPages,
  ]);

  // Render star ratings
  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={`${i < Math.floor(rating) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"} ${i === Math.floor(rating) && rating % 1 > 0 ? "text-yellow-500 fill-yellow-500 opacity-60" : ""}`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      {/* Cart Sheet */}
      <Cart open={cartOpen} onOpenChange={setCartOpen} />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Marketplace</h1>
            <p className="text-muted-foreground mt-2">
              Browse our collection of waste management and home service
              products
            </p>
          </div>
          <Button onClick={() => setCartOpen(true)}>
            <ShoppingCart className="mr-2 h-4 w-4" />
            Cart ({getCartCount()})
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="price-low-high">
                    Price: Low to High
                  </SelectItem>
                  <SelectItem value="price-high-low">
                    Price: High to Low
                  </SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </div>
          </div>

          <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
            <CollapsibleContent className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h3 className="font-medium mb-2 flex items-center">
                        <SlidersHorizontal className="mr-2 h-4 w-4" />
                        Categories
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <Button
                            variant={
                              selectedCategory === "" ? "default" : "outline"
                            }
                            size="sm"
                            className="mr-2"
                            onClick={() => setSelectedCategory("")}
                          >
                            All
                          </Button>
                        </div>
                        {categories.map((category) => (
                          <div key={category} className="flex items-center">
                            <Button
                              variant={
                                selectedCategory === category
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              className="mr-2"
                              onClick={() => setSelectedCategory(category)}
                            >
                              {category}
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-4 flex items-center">
                        <SlidersHorizontal className="mr-2 h-4 w-4" />
                        Price Range
                      </h3>
                      <div className="px-2">
                        <Slider
                          defaultValue={[0, 500]}
                          max={500}
                          step={10}
                          value={priceRange}
                          onValueChange={(value) =>
                            setPriceRange(value as [number, number])
                          }
                          className="mb-6"
                        />
                        <div className="flex justify-between">
                          <span>${priceRange[0]}</span>
                          <span>${priceRange[1]}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2 flex items-center">
                        <SlidersHorizontal className="mr-2 h-4 w-4" />
                        Availability
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <Button variant="outline" size="sm" className="mr-2">
                            In Stock
                          </Button>
                        </div>
                        <div className="flex items-center">
                          <Button variant="outline" size="sm" className="mr-2">
                            On Sale
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      className="mr-2"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("");
                        setPriceRange([0, 500]);
                        setSortBy("featured");
                      }}
                    >
                      Reset Filters
                    </Button>
                    <Button size="sm" onClick={() => setFiltersOpen(false)}>
                      Apply Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>
        </div>

        {/* Active Filters */}
        {(selectedCategory !== "" ||
          searchQuery !== "" ||
          priceRange[0] > 0 ||
          priceRange[1] < 500) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedCategory !== "" && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Category: {selectedCategory}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 ml-1 p-0"
                  onClick={() => setSelectedCategory("")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}
            {searchQuery !== "" && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Search: {searchQuery}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 ml-1 p-0"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}
            {(priceRange[0] > 0 || priceRange[1] < 500) && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Price: ${priceRange[0]} - ${priceRange[1]}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 ml-1 p-0"
                  onClick={() => setPriceRange([0, 500])}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden h-full flex flex-col"
              >
                <div className="relative">
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="object-cover w-full h-full transition-transform hover:scale-105"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/80 hover:bg-white"
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                  {product.discountPercentage && (
                    <Badge className="absolute top-2 left-2 bg-red-500">
                      {product.discountPercentage}% OFF
                    </Badge>
                  )}
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Badge
                        variant="outline"
                        className="text-white border-white"
                      >
                        Out of Stock
                      </Badge>
                    </div>
                  )}
                </div>
                <CardContent className="pt-4 flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <Badge variant="outline">{product.category}</Badge>
                    {renderStarRating(product.rating)}
                  </div>
                  <h3 className="font-semibold text-lg mb-1 line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="font-bold text-lg">
                      ${product.price.toFixed(2)}
                      {product.discountPercentage && (
                        <span className="text-sm text-muted-foreground line-through ml-2">
                          $
                          {(
                            product.price /
                            (1 - product.discountPercentage / 100)
                          ).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {product.reviewCount} reviews
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t pt-4">
                  <Button
                    className="w-full"
                    disabled={!product.inStock}
                    onClick={() => {
                      addItem(product);
                      speak(`Added ${product.name} to your cart`);
                    }}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add to Cart
                  </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="col-span-3 py-12 text-center">
              <h3 className="text-lg font-medium mb-2">No products found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("");
                  setPriceRange([0, 500]);
                }}
              >
                Reset Filters
              </Button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination className="mt-8">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  className={
                    currentPage === 1 ? "pointer-events-none opacity-50" : ""
                  }
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage(page);
                      }}
                      isActive={currentPage === page}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages)
                      setCurrentPage(currentPage + 1);
                  }}
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </main>

      <Footer />
    </div>
  );
};

// X icon component
const X = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export default MarketplacePage;
