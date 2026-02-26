import { useState } from 'react';
import { useGetAllApps, useSearchApps } from '../hooks/useQueries';
import { Input } from '@/components/ui/input';
import { Search, Package } from 'lucide-react';
import AppCard from '../components/AppCard';

interface HomePageProps {
  isAdmin: boolean;
}

export default function HomePage({ isAdmin }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { data: allApps = [], isLoading: isLoadingAll } = useGetAllApps();
  const { data: searchResults = [], isLoading: isSearching } = useSearchApps(searchQuery);

  const apps = searchQuery.trim() ? searchResults : allApps;
  const isLoading = searchQuery.trim() ? isSearching : isLoadingAll;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 px-4">
        {/* Content */}
        <div className="container max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground drop-shadow-lg">
              Mod APK Hamza
            </h1>
            <p className="text-lg text-foreground/90 max-w-2xl mx-auto drop-shadow-md font-medium" dir="auto">
              اپنی پسندیدہ ایپس کو ڈاؤن لوڈ کریں - Download your favorite modified apps
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search apps... / ایپس تلاش کریں"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base bg-card/80 backdrop-blur-md shadow-lg border-primary/30"
              dir="auto"
            />
          </div>
        </div>
      </section>

      {/* Apps Grid */}
      <section className="py-12 px-4">
        <div className="container max-w-6xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="text-center bg-card/80 backdrop-blur-md p-8 rounded-lg shadow-xl">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
                <p className="text-foreground font-medium">Loading apps...</p>
              </div>
            </div>
          ) : apps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-card/80 backdrop-blur-md p-8 rounded-lg shadow-xl">
              <Package className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">No Apps Found</h3>
              <p className="text-foreground/80 max-w-md" dir="auto">
                {searchQuery.trim()
                  ? 'کوئی ایپ نہیں ملی - No apps match your search'
                  : 'ابھی کوئی ایپ دستیاب نہیں - No apps available yet'}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6 bg-card/80 backdrop-blur-md p-4 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-foreground">
                  {searchQuery.trim() ? 'Search Results' : 'All Apps'}
                </h2>
                <span className="text-sm text-foreground/70 font-medium">
                  {apps.length} {apps.length === 1 ? 'app' : 'apps'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {apps.map((app) => (
                  <AppCard key={app.id} app={app} isAdmin={isAdmin} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
