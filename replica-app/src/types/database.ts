export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string | null
          phone: string | null
          sns_provider: string | null
          sns_id: string | null
          nickname: string
          avatar_url: string | null
          gender: 'male' | 'female' | 'other' | null
          date_of_birth: string | null
          bio: string
          coins_balance: number
          followers_count: number
          following_count: number
          rooms_hosted_count: number
          gifts_received_count: number
          is_private: boolean
          is_blocked: boolean
          is_online: boolean
          last_active_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email?: string | null
          phone?: string | null
          sns_provider?: string | null
          sns_id?: string | null
          nickname: string
          avatar_url?: string | null
          gender?: 'male' | 'female' | 'other' | null
          date_of_birth?: string | null
          bio?: string
          coins_balance?: number
          followers_count?: number
          following_count?: number
          rooms_hosted_count?: number
          gifts_received_count?: number
          is_private?: boolean
          is_blocked?: boolean
          is_online?: boolean
          last_active_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          phone?: string | null
          sns_provider?: string | null
          sns_id?: string | null
          nickname?: string
          avatar_url?: string | null
          gender?: 'male' | 'female' | 'other' | null
          date_of_birth?: string | null
          bio?: string
          coins_balance?: number
          followers_count?: number
          following_count?: number
          rooms_hosted_count?: number
          gifts_received_count?: number
          is_private?: boolean
          is_blocked?: boolean
          is_online?: boolean
          last_active_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      rooms: {
        Row: {
          id: string
          host_id: string
          title: string
          cover_url: string | null
          tags: string[]
          privacy: 'public' | 'friends' | 'private'
          max_listeners: number
          current_listeners: number
          status: 'live' | 'ended' | 'scheduled'
          livekit_room_name: string | null
          started_at: string | null
          ended_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          host_id: string
          title: string
          cover_url?: string | null
          tags?: string[]
          privacy?: 'public' | 'friends' | 'private'
          max_listeners?: number
          current_listeners?: number
          status?: 'live' | 'ended' | 'scheduled'
          livekit_room_name?: string | null
          started_at?: string | null
          ended_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          host_id?: string
          title?: string
          cover_url?: string | null
          tags?: string[]
          privacy?: 'public' | 'friends' | 'private'
          max_listeners?: number
          current_listeners?: number
          status?: 'live' | 'ended' | 'scheduled'
          livekit_room_name?: string | null
          started_at?: string | null
          ended_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      participants: {
        Row: {
          id: string
          room_id: string
          user_id: string
          role: 'host' | 'cohost' | 'listener'
          is_speaking: boolean
          is_muted: boolean
          joined_at: string
          left_at: string | null
        }
        Insert: {
          id?: string
          room_id: string
          user_id: string
          role?: 'host' | 'cohost' | 'listener'
          is_speaking?: boolean
          is_muted?: boolean
          joined_at?: string
          left_at?: string | null
        }
        Update: {
          id?: string
          room_id?: string
          user_id?: string
          role?: 'host' | 'cohost' | 'listener'
          is_speaking?: boolean
          is_muted?: boolean
          joined_at?: string
          left_at?: string | null
        }
      }
      messages: {
        Row: {
          id: string
          room_id: string | null
          sender_id: string
          recipient_id: string | null
          type: 'text' | 'voice' | 'gift' | 'system'
          content: string
          voice_duration_seconds: number | null
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          room_id?: string | null
          sender_id: string
          recipient_id?: string | null
          type?: 'text' | 'voice' | 'gift' | 'system'
          content: string
          voice_duration_seconds?: number | null
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          room_id?: string | null
          sender_id?: string
          recipient_id?: string | null
          type?: 'text' | 'voice' | 'gift' | 'system'
          content?: string
          voice_duration_seconds?: number | null
          read_at?: string | null
          created_at?: string
        }
      }
      gifts: {
        Row: {
          id: string
          name: string
          icon_url: string
          animation_url: string | null
          coin_price: number
          category: 'standard' | 'premium' | 'animated' | 'seasonal'
          is_active: boolean
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          icon_url: string
          animation_url?: string | null
          coin_price: number
          category?: 'standard' | 'premium' | 'animated' | 'seasonal'
          is_active?: boolean
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          icon_url?: string
          animation_url?: string | null
          coin_price?: number
          category?: 'standard' | 'premium' | 'animated' | 'seasonal'
          is_active?: boolean
          sort_order?: number
          created_at?: string
        }
      }
      gift_transactions: {
        Row: {
          id: string
          sender_id: string
          recipient_id: string
          gift_id: string
          room_id: string | null
          coins_spent: number
          created_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          recipient_id: string
          gift_id: string
          room_id?: string | null
          coins_spent: number
          created_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          recipient_id?: string
          gift_id?: string
          room_id?: string | null
          coins_spent?: number
          created_at?: string
        }
      }
      coin_packages: {
        Row: {
          id: string
          name: string
          coin_amount: number
          bonus_coins: number
          price_usd_cents: number
          currency: string
          platform_product_id_android: string | null
          platform_product_id_ios: string | null
          is_active: boolean
          sort_order: number
        }
        Insert: {
          id?: string
          name: string
          coin_amount: number
          bonus_coins: number
          price_usd_cents: number
          currency?: string
          platform_product_id_android?: string | null
          platform_product_id_ios?: string | null
          is_active?: boolean
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          coin_amount?: number
          bonus_coins?: number
          price_usd_cents?: number
          currency?: string
          platform_product_id_android?: string | null
          platform_product_id_ios?: string | null
          is_active?: boolean
          sort_order?: number
        }
      }
      coin_transactions: {
        Row: {
          id: string
          user_id: string
          type: 'purchase' | 'spend' | 'refund' | 'bonus'
          amount: number
          balance_after: number
          related_type: string | null
          related_id: string | null
          stripe_session_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'purchase' | 'spend' | 'refund' | 'bonus'
          amount: number
          balance_after: number
          related_type?: string | null
          related_id?: string | null
          stripe_session_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'purchase' | 'spend' | 'refund' | 'bonus'
          amount?: number
          balance_after?: number
          related_type?: string | null
          related_id?: string | null
          stripe_session_id?: string | null
          created_at?: string
        }
      }
      follows: {
        Row: {
          id: string
          follower_id: string
          following_id: string
          status: 'pending' | 'accepted' | 'blocked'
          created_at: string
        }
        Insert: {
          id?: string
          follower_id: string
          following_id: string
          status?: 'pending' | 'accepted' | 'blocked'
          created_at?: string
        }
        Update: {
          id?: string
          follower_id?: string
          following_id?: string
          status?: 'pending' | 'accepted' | 'blocked'
          created_at?: string
        }
      }
      blocks: {
        Row: {
          id: string
          blocker_id: string
          blocked_id: string
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          blocker_id: string
          blocked_id: string
          reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          blocker_id?: string
          blocked_id?: string
          reason?: string | null
          created_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          reporter_id: string
          reported_id: string
          room_id: string | null
          reason: 'spam' | 'harassment' | 'inappropriate' | 'other'
          description: string | null
          status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
          reviewed_by: string | null
          reviewed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          reported_id: string
          room_id?: string | null
          reason: 'spam' | 'harassment' | 'inappropriate' | 'other'
          description?: string | null
          status?: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          reporter_id?: string
          reported_id?: string
          room_id?: string | null
          reason?: 'spam' | 'harassment' | 'inappropriate' | 'other'
          description?: string | null
          status?: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'follow' | 'gift' | 'mention' | 'invite' | 'system'
          title: string
          body: string
          data: Json
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'follow' | 'gift' | 'mention' | 'invite' | 'system'
          title: string
          body: string
          data?: Json
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'follow' | 'gift' | 'mention' | 'invite' | 'system'
          title?: string
          body?: string
          data?: Json
          is_read?: boolean
          created_at?: string
        }
      }
    }
    Views: {}
    Functions: {
      join_room: {
        Args: { room_id: string }
        Returns: { room_id: string; participant_id: string; livekit_room_name: string }[]
      }
      leave_room: {
        Args: { room_id: string }
        Returns: void
      }
      send_gift: {
        Args: { sender_id: string; recipient_id: string; gift_id: string; room_id: string | null; coins_spent: number }
        Returns: { gift_transaction_id: string; coins_balance_after: number }[]
      }
    }
    Enums: {
      user_gender: 'male' | 'female' | 'other'
      room_privacy: 'public' | 'friends' | 'private'
      room_status: 'live' | 'ended' | 'scheduled'
      participant_role: 'host' | 'cohost' | 'listener'
      message_type: 'text' | 'voice' | 'gift' | 'system'
      gift_category: 'standard' | 'premium' | 'animated' | 'seasonal'
      coin_txn_type: 'purchase' | 'spend' | 'refund' | 'bonus'
      follow_status: 'pending' | 'accepted' | 'blocked'
      report_reason: 'spam' | 'harassment' | 'inappropriate' | 'other'
      report_status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
      notification_type: 'follow' | 'gift' | 'mention' | 'invite' | 'system'
    }
    CompositeTypes: {}
  }
}

type Json = string | number | boolean | null | { [key: string]: Json } | Json[]
