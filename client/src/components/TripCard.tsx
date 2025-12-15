import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Calendar, MapPin } from "lucide-react";
import ResponsiveImage from "./ResponsiveImage";
import type { Trip } from "../../../drizzle/schema";

interface TripCardProps {
  trip: Trip;
}

export default function TripCard({ trip }: TripCardProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Link href={`/trips/${trip.slug}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
        {trip.coverImage && (
          <div className="aspect-video w-full overflow-hidden">
            <ResponsiveImage
              src={trip.coverImage}
              alt={trip.title}
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 400px"
              aspectRatio="16/9"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex items-center space-x-2 mb-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <Badge variant="secondary">{trip.destination}</Badge>
          </div>
          <CardTitle>{trip.title}</CardTitle>
          <CardDescription className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>
              {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">
            NT$ {trip.price.toLocaleString()}
          </div>
        </CardContent>
        <CardFooter>
          <div className="w-full text-center py-2 px-4 bg-primary text-primary-foreground rounded-md font-medium">
            查看行程
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
