import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapContainer, TileLayer, Marker, useMapEvents, Circle, Popup } from 'react-leaflet';
import { X, CheckCircle, MapPin, Wifi } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for new location
const newLocationIcon = L.divIcon({
  className: 'custom-marker',
  html: `
    <div style="
      background-color: #3b82f6;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 4px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: pulse 2s infinite;
    ">
      <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

function LocationMarker({ position, onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });

  return position ? (
    <>
      <Marker position={position} icon={newLocationIcon}>
        <Popup>
          <div className="text-center" dir="rtl">
            <p className="font-bold text-blue-600">الموقع المحدد</p>
            <p className="text-sm text-gray-600 mt-1">
              {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
            </p>
          </div>
        </Popup>
      </Marker>
      <Circle
        center={position}
        radius={100}
        pathOptions={{
          color: '#3b82f6',
          fillColor: '#3b82f6',
          fillOpacity: 0.1,
        }}
      />
    </>
  ) : null;
}

export default function NetworkMapPicker({ networks, onLocationSelected, onCancel }) {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [currentLayer, setCurrentLayer] = useState('streets');
  const mapRef = useRef();

  // Default center: 24°34'19.5"N 46°36'10.7"E
  const defaultCenter = [24.5720833, 46.6029722];
  
  const layers = {
    streets: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    topo: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
  };

  const handleLocationSelect = (latlng) => {
    setSelectedLocation(latlng);
  };

  const handleConfirm = () => {
    if (selectedLocation) {
      onLocationSelected(selectedLocation);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <Card className="w-full max-w-5xl max-h-[90vh] overflow-hidden">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <CardTitle>تحديد موقع الشبكة على الخريطة</CardTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={currentLayer === 'streets' ? 'default' : 'outline'}
              onClick={() => setCurrentLayer('streets')}
              className={currentLayer === 'streets' ? 'bg-blue-600' : ''}
            >
              شوارع
            </Button>
            <Button
              size="sm"
              variant={currentLayer === 'satellite' ? 'default' : 'outline'}
              onClick={() => setCurrentLayer('satellite')}
              className={currentLayer === 'satellite' ? 'bg-blue-600' : ''}
            >
              قمر صناعي
            </Button>
            <Button
              size="sm"
              variant={currentLayer === 'topo' ? 'default' : 'outline'}
              onClick={() => setCurrentLayer('topo')}
              className={currentLayer === 'topo' ? 'bg-blue-600' : ''}
            >
              طبوغرافي
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="p-4 bg-blue-50 border-b">
            <div className="flex items-start gap-3">
              <div className="bg-blue-600 p-2 rounded-full">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-blue-900">كيفية الاستخدام:</p>
                <ul className="text-sm text-blue-800 mt-2 space-y-1 list-disc list-inside">
                  <li>انقر على أي نقطة على الخريطة لتحديد موقع الشبكة</li>
                  <li>يمكنك التكبير والتصغير للحصول على دقة أفضل</li>
                  <li>الدوائر الزرقاء تمثل مواقع الشبكات الموجودة</li>
                  <li>اضغط "تأكيد الموقع" بعد اختيار الموقع المناسب</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div style={{ height: '500px', width: '100%' }}>
            <MapContainer
              center={defaultCenter}
              zoom={15}
              maxZoom={22}
              style={{ height: '100%', width: '100%' }}
              ref={mapRef}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url={layers[currentLayer]}
                maxZoom={22}
              />
              
              {/* Existing Networks */}
              {networks.map((network) => (
                <React.Fragment key={network.id}>
                  <Circle
                    center={[network.latitude, network.longitude]}
                    radius={100}
                    pathOptions={{
                      color: network.is_active ? '#10b981' : '#6b7280',
                      fillColor: network.is_active ? '#10b981' : '#6b7280',
                      fillOpacity: 0.1,
                    }}
                  />
                  <Marker position={[network.latitude, network.longitude]}>
                    <Popup>
                      <div className="text-right" dir="rtl">
                        <div className="flex items-center gap-2 mb-2">
                          <Wifi className={`w-4 h-4 ${network.is_active ? 'text-green-600' : 'text-gray-600'}`} />
                          <p className="font-bold">{network.location_name}</p>
                        </div>
                        <p className="text-sm text-gray-600">{network.network_name}</p>
                        {network.address && (
                          <p className="text-xs text-gray-500 mt-1">{network.address}</p>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                </React.Fragment>
              ))}

              {/* New Location Marker */}
              <LocationMarker position={selectedLocation} onLocationSelect={handleLocationSelect} />
            </MapContainer>
          </div>

          {selectedLocation && (
            <div className="p-4 bg-green-50 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-green-600 p-2 rounded-full">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-green-900">تم تحديد الموقع</p>
                    <p className="text-sm text-green-700">
                      الإحداثيات: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t pt-6 flex gap-3">
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            إلغاء
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedLocation}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            <CheckCircle className="w-4 h-4 ml-2" />
            تأكيد الموقع
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}