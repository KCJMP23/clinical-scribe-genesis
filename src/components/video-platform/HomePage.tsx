
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { VideoCategory } from "./types";
import { VideoGrid } from "./VideoGrid";
import { CategoryFilter } from "./CategoryFilter";
import { SearchBar } from "./SearchBar";
import { FeaturedVideo } from "./FeaturedVideo";
import { VideoPlaylist } from "./VideoPlaylist";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

export function HomePage() {
  const [loading, setLoading] = useState(true);
  const [featuredVideo, setFeaturedVideo] = useState<any>(null);
  const [trendingVideos, setTrendingVideos] = useState<any[]>([]);
  const [recommendedVideos, setRecommendedVideos] = useState<any[]>([]);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetchVideosAndCategories();
  }, []);

  const fetchVideosAndCategories = async () => {
    setLoading(true);
    try {
      // Fetch categories
      const { data: categoryData, error: categoryError } = await supabase
        .from("video_categories")
        .select("*")
        .order("name");

      if (categoryError) throw categoryError;
      setCategories(categoryData || []);

      // Fetch trending videos
      const { data: trendingData, error: trendingError } = await supabase
        .from("videos")
        .select("*, video_categories(*), channels(*)")
        .order("view_count", { ascending: false })
        .limit(10);

      if (trendingError) throw trendingError;
      setTrendingVideos(trendingData || []);

      // Set featured video (most viewed)
      if (trendingData && trendingData.length > 0) {
        setFeaturedVideo(trendingData[0]);
      }

      // Fetch recommended videos (newest)
      const { data: recommendedData, error: recommendedError } = await supabase
        .from("videos")
        .select("*, video_categories(*), channels(*)")
        .order("created_at", { ascending: false })
        .limit(12);

      if (recommendedError) throw recommendedError;
      setRecommendedVideos(recommendedData || []);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      toast({
        title: "Failed to load content",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  // Filter videos based on search query and selected category
  const filteredVideos = recommendedVideos.filter((video) => {
    const matchesSearch = searchQuery === "" || 
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || 
      video.video_category_id === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <h1 className="text-3xl font-bold">Medical Education Videos</h1>
        <SearchBar onSearch={handleSearch} />
      </div>

      {loading ? (
        <div className="space-y-8">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-40 rounded-lg" />
            <Skeleton className="h-40 rounded-lg" />
            <Skeleton className="h-40 rounded-lg" />
          </div>
        </div>
      ) : (
        <>
          {featuredVideo && (
            <FeaturedVideo video={featuredVideo} />
          )}

          <CategoryFilter 
            categories={categories} 
            selectedCategory={selectedCategory}
            onChange={handleCategoryChange}
          />

          <Tabs defaultValue="recommended" className="w-full">
            <TabsList>
              <TabsTrigger value="recommended">Recommended</TabsTrigger>
              <TabsTrigger value="trending">Trending</TabsTrigger>
              <TabsTrigger value="accredited">Accredited Courses</TabsTrigger>
            </TabsList>
            <TabsContent value="recommended" className="py-4">
              <VideoGrid videos={filteredVideos} />
            </TabsContent>
            <TabsContent value="trending" className="py-4">
              <VideoPlaylist title="Trending Videos" videos={trendingVideos} />
            </TabsContent>
            <TabsContent value="accredited" className="py-4">
              <VideoPlaylist 
                title="Accredited Courses" 
                videos={filteredVideos.filter(v => v.is_accredited)} 
              />
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
