
export interface VideoCategory {
  id: string;
  name: string;
  slug: string;
  parent_id?: string;
  description?: string;
  created_at: string;
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  thumbnail_url?: string;
  created_at: string;
  updated_at: string;
  subscriber_count: number;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnail_url: string;
  duration_seconds: number;
  view_count: number;
  created_at: string;
  channel_id: string;
  video_category_id: string;
  is_accredited: boolean;
  accreditation_type?: string;
  transcript?: string;
  video_categories?: VideoCategory;
  channels?: Channel;
}

export interface Subscription {
  id: string;
  user_id: string;
  channel_id: string;
  created_at: string;
}
