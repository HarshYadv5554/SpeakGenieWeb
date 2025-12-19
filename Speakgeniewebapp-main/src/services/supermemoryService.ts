/**
 * Supermemory API Service
 * Core service for integrating with Supermemory's memory API
 * https://supermemory.ai/
 */

import type {
  SupermemoryConfig,
  StoreMemoryRequest,
  StoreMemoryResponse,
  RecallMemoryRequest,
  RecallMemoryResponse,
  Memory,
  MemoryCategory,
  MemoryMetadata,
} from '../types/supermemory';

class SupermemoryService {
  private config: SupermemoryConfig;
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    // Initialize with environment variables or defaults
    this.apiKey = import.meta.env.VITE_SUPERMEMORY_API_KEY || '';
    this.baseUrl = import.meta.env.VITE_SUPERMEMORY_BASE_URL || 'https://api.supermemory.ai/v1';
    
    this.config = {
      apiKey: this.apiKey,
      baseUrl: this.baseUrl,
    };
  }

  /**
   * Initialize or update configuration
   */
  public configure(config: Partial<SupermemoryConfig>): void {
    this.config = { ...this.config, ...config };
    if (config.apiKey) this.apiKey = config.apiKey;
    if (config.baseUrl) this.baseUrl = config.baseUrl;
  }

  /**
   * Store a memory in Supermemory
   */
  public async storeMemory(
    userId: string,
    content: string,
    category: MemoryCategory,
    metadata: MemoryMetadata,
    tags?: string[]
  ): Promise<StoreMemoryResponse> {
    try {
      const request: StoreMemoryRequest = {
        userId,
        content,
        category,
        metadata,
        tags,
      };

      const response = await this.makeRequest<StoreMemoryResponse>('/memory/store', {
        method: 'POST',
        body: JSON.stringify(request),
      });

      return response;
    } catch (error) {
      console.error('Error storing memory:', error);
      return {
        success: false,
        memoryId: '',
        message: error instanceof Error ? error.message : 'Failed to store memory',
      };
    }
  }

  /**
   * Recall memories based on query and filters
   */
  public async recallMemories(
    userId: string,
    query?: string,
    category?: MemoryCategory,
    tags?: string[],
    limit: number = 10,
    timeRange?: { start: number; end: number }
  ): Promise<RecallMemoryResponse> {
    try {
      const request: RecallMemoryRequest = {
        userId,
        query,
        category,
        tags,
        limit,
        timeRange,
      };

      const response = await this.makeRequest<RecallMemoryResponse>('/memory/recall', {
        method: 'POST',
        body: JSON.stringify(request),
      });

      return response;
    } catch (error) {
      console.error('Error recalling memories:', error);
      return {
        success: false,
        memories: [],
        totalCount: 0,
      };
    }
  }

  /**
   * Update an existing memory
   */
  public async updateMemory(
    memoryId: string,
    updates: Partial<Memory>
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await this.makeRequest<{ success: boolean; message?: string }>(
        `/memory/${memoryId}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      );

      return response;
    } catch (error) {
      console.error('Error updating memory:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update memory',
      };
    }
  }

  /**
   * Delete a memory
   */
  public async deleteMemory(memoryId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await this.makeRequest<{ success: boolean; message?: string }>(
        `/memory/${memoryId}`,
        {
          method: 'DELETE',
        }
      );

      return response;
    } catch (error) {
      console.error('Error deleting memory:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete memory',
      };
    }
  }

  /**
   * Get memory statistics for a user
   */
  public async getMemoryStats(userId: string): Promise<any> {
    try {
      const response = await this.makeRequest<any>(`/memory/stats/${userId}`, {
        method: 'GET',
      });

      return response;
    } catch (error) {
      console.error('Error fetching memory stats:', error);
      return null;
    }
  }

  /**
   * Search memories with semantic understanding
   */
  public async semanticSearch(
    userId: string,
    query: string,
    limit: number = 10
  ): Promise<Memory[]> {
    try {
      const response = await this.makeRequest<{ memories: Memory[] }>('/memory/search', {
        method: 'POST',
        body: JSON.stringify({
          userId,
          query,
          limit,
        }),
      });

      return response.memories || [];
    } catch (error) {
      console.error('Error performing semantic search:', error);
      return [];
    }
  }

  /**
   * Bulk store memories
   */
  public async bulkStoreMemories(
    memories: Array<{
      userId: string;
      content: string;
      category: MemoryCategory;
      metadata: MemoryMetadata;
      tags?: string[];
    }>
  ): Promise<{ success: boolean; stored: number; failed: number }> {
    try {
      const response = await this.makeRequest<{ success: boolean; stored: number; failed: number }>(
        '/memory/bulk-store',
        {
          method: 'POST',
          body: JSON.stringify({ memories }),
        }
      );

      return response;
    } catch (error) {
      console.error('Error bulk storing memories:', error);
      return {
        success: false,
        stored: 0,
        failed: memories.length,
      };
    }
  }

  /**
   * Make HTTP request to Supermemory API
   */
  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`,
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`Supermemory API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Check if service is configured
   */
  public isConfigured(): boolean {
    return !!this.apiKey && !!this.baseUrl;
  }

  /**
   * Health check
   */
  public async healthCheck(): Promise<boolean> {
    try {
      const response = await this.makeRequest<{ status: string }>('/health', {
        method: 'GET',
      });
      return response.status === 'ok';
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const supermemoryService = new SupermemoryService();

// Export class for testing or multiple instances
export default SupermemoryService;

