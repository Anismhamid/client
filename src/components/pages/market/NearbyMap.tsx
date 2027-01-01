import { FunctionComponent, useEffect, useRef } from 'react';
import { Box, Button } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTranslation } from 'react-i18next';
import { BRAND } from '../../navbar/theme/brand';

export interface NearbyMapPin {
    key: string;
    lat: number;
    lng: number;
    count: number;
    label: string;
    selected: boolean;
    onClick: () => void;
}

interface NearbyMapProps {
    center: { name?: string; lat: number; lng: number } | null;
    pins: NearbyMapPin[];
}

/**
 * Real map for "near me": Leaflet from the npm bundle (no CDN, so
 * the CSP script-src stays 'self') with OpenStreetMap raster tiles
 * as images (img-src already allows https:). Pins sit on approximate
 * city centres only — never on a seller address.
 */
const NearbyMap: FunctionComponent<NearbyMapProps> = ({ center, pins }) => {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const layerRef = useRef<L.LayerGroup | null>(null);
    const pinsRef = useRef(pins);
    pinsRef.current = pins;

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;
        const map = L.map(containerRef.current, {
            scrollWheelZoom: false,
            attributionControl: true,
        }).setView([32.519, 35.152], 11);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
        }).addTo(map);
        layerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;
        return () => {
            map.remove();
            mapRef.current = null;
            layerRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const layer = layerRef.current;
        if (!map || !layer) return;
        layer.clearLayers();

        const bounds: L.LatLngExpression[] = [];
        if (center) {
            bounds.push([center.lat, center.lng]);
            L.circleMarker([center.lat, center.lng], {
                radius: 9,
                color: '#fff',
                weight: 3,
                fillColor: BRAND.brown,
                fillOpacity: 1,
            })
                .bindTooltip(center.name ?? '', { direction: 'top' })
                .addTo(layer);
        }

        for (const pin of pins) {
            bounds.push([pin.lat, pin.lng]);
            const size = pin.count > 1 ? 40 : 30;
            const icon = L.divIcon({
                className: 'safqa-nearby-pin',
                html: `<span style="display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:50%;background:${pin.selected ? BRAND.saddle : BRAND.gold};color:#fff;font-weight:800;font-size:14px;border:3px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.35)">${pin.count > 1 ? pin.count : '•'}</span>`,
                iconSize: [size, size],
                iconAnchor: [size / 2, size / 2],
            });
            L.marker([pin.lat, pin.lng], {
                icon,
                keyboard: true,
                title: pin.label,
            })
                .on('click', () => {
                    const current = pinsRef.current.find(
                        (p) => p.key === pin.key,
                    );
                    current?.onClick();
                })
                .bindTooltip(pin.label, { direction: 'top' })
                .addTo(layer);
        }

        if (bounds.length > 1) {
            map.fitBounds(L.latLngBounds(bounds).pad(0.18), {
                maxZoom: 13,
            });
        } else if (center) {
            map.setView([center.lat, center.lng], 11);
        }
        // Leaflet measures its container; after layout settles make
        // sure tiles fill the box (mobile rotation / sheet resize).
        const timer = window.setTimeout(() => map.invalidateSize(), 150);
        return () => window.clearTimeout(timer);
    }, [center, pins]);

    const openUrl = center
        ? `https://www.openstreetmap.org/?mlat=${center.lat}&mlon=${center.lng}#map=12/${center.lat}/${center.lng}`
        : 'https://www.openstreetmap.org/#map=11/32.519/35.152';

    return (
        <Box>
            <Box
                ref={containerRef}
                dir='ltr'
                role='application'
                aria-label={t('ideas.nearby.mapLabel')}
                sx={{
                    height: { xs: 320, md: 460 },
                    width: '100%',
                    zIndex: 0,
                    '& .leaflet-container': { font: 'inherit' },
                }}
            />
            <Button
                component='a'
                href={openUrl}
                target='_blank'
                rel='noreferrer'
                size='small'
                endIcon={<OpenInNewIcon fontSize='small' />}
                sx={{ m: 1, minHeight: 44 }}
            >
                {t('mainNav.openInMap')}
            </Button>
        </Box>
    );
};

export default NearbyMap;
