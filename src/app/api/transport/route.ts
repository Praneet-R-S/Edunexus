import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  try {
    const db = getDB();
    const routes = db.prepare('SELECT * FROM bus_routes').all();

    // Attach stops to each route
    const routesWithStops = (routes as Array<Record<string, unknown>>).map(route => {
      const stops = db.prepare('SELECT * FROM bus_stops WHERE route_id = ? ORDER BY stop_order')
        .all(route.id as string);
      return { ...route, stops };
    });

    return NextResponse.json({ success: true, data: routesWithStops });
  } catch (error) {
    console.error('Transport API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
