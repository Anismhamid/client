import {
    Box,
    Card,
    CardActionArea,
    CardMedia,
    Chip,
    Rating,
    Stack,
    Typography,
    alpha,
} from "@mui/material";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import {
    formatPrice,
    getFinalPrice,
    getValidDiscount,
    hasValidPrice,
} from "../../../helpers/dateAndPriceFormat";
import { memo, useCallback } from "react";
import { productsPathes } from "../../../routes/routes";
import { Posts } from "../../../interfaces/Posts";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { categoryLabels } from "../../../interfaces/postsCategoeis";
import type { Category } from "../../../interfaces/categories";
import { getAverageRating } from "./helpers/helperFunctions";

const BRAND = "#B8860B";
const BRAND_DARK = "#8B4513";

const RelatedProductCard = memo(({ product }: { product: Posts }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const validDiscount = getValidDiscount(
        product.price,
        product.sale,
        product.discount,
    );
    const finalPrice = getFinalPrice(
        product.price,
        product.sale,
        product.discount,
    );
    const categoryLabel = product.category
        ? t(`categories.${product.category}.label`, {
              defaultValue:
                  categoryLabels[product.category as Category] ??
                  t("categories.title", { defaultValue: "الفئات" }),
          })
        : t("categories.title", { defaultValue: "الفئات" });

    const handleProductClick = useCallback(() => {
        navigate(`${productsPathes.postsDetails}/${product.category}/${product.brand}/${product._id}`);
    }, [navigate, product]);

    return (
        <Card
            elevation={0}
            sx={{
                height: "100%",
                overflow: "hidden",
                borderRadius: "24px",
                border: `1px solid ${alpha(BRAND, 0.18)}`,
                bgcolor: "background.paper",
                boxShadow: `0 22px 44px -32px ${alpha(BRAND_DARK, 0.65)}`,
                transition: "transform .25s ease, box-shadow .25s ease",
                "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: `0 30px 54px -32px ${alpha(BRAND_DARK, 0.8)}`,
                    "& .related-media": { transform: "scale(1.05)" },
                },
                "@media (prefers-reduced-motion: reduce)": {
                    transition: "none",
                    "&:hover": { transform: "none" },
                    "& .related-media": { transition: "none" },
                },
            }}
        >
            <CardActionArea
                onClick={handleProductClick}
                aria-label={product.product_name}
                sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}
            >
                <Box sx={{ position: "relative", overflow: "hidden" }}>
                    <CardMedia
                        className="related-media"
                        component="img"
                        src={product.image?.url || "/placeholder-product.png"}
                        alt={product.product_name}
                        sx={{
                            width: "100%",
                            aspectRatio: "4 / 3",
                            objectFit: "cover",
                            display: "block",
                            transition: "transform .45s ease",
                        }}
                    />
                    <Box
                        aria-hidden
                        sx={{
                            position: "absolute",
                            inset: 0,
                            background:
                                "linear-gradient(180deg, transparent 52%, rgba(60,58,56,.42))",
                        }}
                    />
                    <Chip
                        size="small"
                        label={categoryLabel}
                        sx={{
                            position: "absolute",
                            top: 10,
                            insetInlineStart: 10,
                            maxWidth: "calc(100% - 20px)",
                            fontWeight: 800,
                            color: "#3C3A38",
                            bgcolor: "rgba(255,248,225,.94)",
                            backdropFilter: "blur(8px)",
                        }}
                    />
                    {validDiscount > 0 && (
                        <Chip
                            size="small"
                            label={`-${validDiscount}%`}
                            sx={{
                                position: "absolute",
                                bottom: 10,
                                insetInlineStart: 10,
                                fontWeight: 900,
                                color: "#fff",
                                background: "linear-gradient(135deg,#D32F2F,#8B1E1E)",
                            }}
                        />
                    )}
                </Box>
                <Box sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
                    <Typography variant="subtitle1" fontWeight={800} noWrap>
                        {product.product_name}
                    </Typography>
                    {product.location && (
                        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5, color: "text.secondary", minWidth: 0 }}>
                            <LocationOnRoundedIcon sx={{ fontSize: 16, color: BRAND }} />
                            <Typography variant="body2" noWrap>
                                {product.location}
                            </Typography>
                        </Stack>
                    )}
                    <Stack direction="row" alignItems="center" spacing={1} mt={1}>
                        <Rating value={getAverageRating(product)} precision={0.5} readOnly size="small" />
                        <Typography variant="caption" color="text.secondary">
                            ({typeof product.reviews?.length === "number" ? product.reviews.length : 0})
                        </Typography>
                    </Stack>
                    <Stack direction="row" alignItems="baseline" spacing={1} mt="auto" pt={1.25}>
                        <Typography
                            variant="h6"
                            fontWeight={900}
                            sx={{
                                background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`,
                                backgroundClip: "text",
                                WebkitBackgroundClip: "text",
                                color: "transparent",
                            }}
                        >
                            {hasValidPrice(product.price)
                                ? formatPrice(finalPrice)
                                : t("common.product.priceOnRequest", {
                                      defaultValue: "السعر عند الاتفاق",
                                  })}
                        </Typography>
                        {validDiscount > 0 && (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ textDecoration: "line-through" }}
                            >
                                {formatPrice(product.price)}
                            </Typography>
                        )}
                    </Stack>
                </Box>
            </CardActionArea>
        </Card>
    );
});

export default RelatedProductCard;
