import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  AiOutfitService,
  WardrobeItemDto,
  UserBodySummaryDto,
} from '../services/ai-outfit.service';
import {
  OutfitsService,
  RecommendOutfitRequestDto,
} from '../services/outfits.service';

export class RecommendOutfitDto {
  contextPrompt: string;
  wardrobeItems: WardrobeItemDto[];
  bodySummary?: UserBodySummaryDto;
}

@ApiTags('Outfits & AI Stylist')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('outfits')
export class OutfitsController {
  constructor(
    private readonly aiOutfitService: AiOutfitService,
    private readonly outfitsService: OutfitsService,
  ) {}

  @Post('ai-recommend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Nhận tư vấn phối đồ từ WEARSY AI (Gemma 4 Multimodal + ComfyUI Try-on)',
  })
  @ApiResponse({
    status: 200,
    description: 'Gợi ý phối đồ và ảnh render thành công',
  })
  async recommendOutfit(
    @Body() dto: RecommendOutfitRequestDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.outfitsService.recommendAndCreateOutfit(request.user.sub, dto);
  }

  @Post('stylist-chat')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Trò chuyện cùng Trợ lý AI Stylist (đối thoại, hỏi thăm hoàn cảnh, kiểm tra vóc dáng, chốt đồ mới tạo ảnh)',
  })
  @ApiResponse({
    status: 200,
    description: 'Phản hồi từ AI Stylist (hội thoại hoặc chốt outfit)',
  })
  async chatWithStylist(
    @Body()
    dto: {
      messages: { role: string; content: string }[];
      user_name?: string;
      user_profile?: any;
      wardrobe_items?: any[];
      force_finalize?: boolean;
      user_id?: string;
    },
    @Req() request: AuthenticatedRequest,
  ) {
    const userId = request.user.sub;
    let enrichedProfile = dto.user_profile;
    let resolvedUserName = dto.user_name || 'Bạn';

    if (userId) {
      const dbProfile = await this.outfitsService.getUserFullProfile(userId);
      if (dbProfile) {
        resolvedUserName = dto.user_name || dbProfile.user_name;
        enrichedProfile = {
          ...dbProfile,
          ...(dto.user_profile || {}),
        };
      }
    }

    return this.aiOutfitService.chatWithStylist(
      dto.messages || [],
      dto.wardrobe_items || [],
      enrichedProfile,
      resolvedUserName,
      dto.force_finalize || false,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Lấy toàn bộ danh sách outfit của người dùng' })
  async getOutfits(@Req() request: AuthenticatedRequest) {
    return this.outfitsService.getOutfitsByUser(request.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết outfit' })
  async getOutfitDetail(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.outfitsService.getOutfitById(id, request.user.sub);
  }

  @Patch(':id/favorite')
  @ApiOperation({ summary: 'Đổi trạng thái yêu thích outfit' })
  async toggleFavorite(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.outfitsService.toggleFavorite(id, request.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa outfit khỏi tủ đồ' })
  async deleteOutfit(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.outfitsService.deleteOutfit(id, request.user.sub);
  }

  @Post('recommend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Gợi ý outfit kết hợp Layering Canvas 2D và Smart Fit AI',
  })
  @ApiResponse({ status: 200, description: 'Gợi ý outfit thành công' })
  async recommendOutfits(
    @Body() body: RecommendOutfitDto,
    @Req() request: AuthenticatedRequest,
  ) {
    let bodySummary = body.bodySummary;
    let userName = 'Bạn';

    if (request.user.sub) {
      const dbProfile = await this.outfitsService.getUserFullProfile(
        request.user.sub,
      );
      if (dbProfile) {
        userName = dbProfile.user_name;
        bodySummary = {
          gender: dbProfile.gender,
          height_cm: dbProfile.height_cm,
          weight_kg: dbProfile.weight_kg,
          bmi: dbProfile.bmi,
          body_frame: dbProfile.body_frame,
          estimated_size: dbProfile.estimated_size,
          ...(body.bodySummary || {}),
        };
      }
    }

    const outfits = await this.aiOutfitService.generateOutfitRecommendations(
      body.contextPrompt || 'Đi làm văn phòng thanh lịch',
      body.wardrobeItems || [],
      bodySummary,
      userName,
    );
    return {
      success: true,
      data: outfits,
    };
  }

  @Post('recommend-by-context')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Gợi ý outfit nâng cao theo ngữ cảnh thời tiết, địa điểm',
  })
  @ApiResponse({ status: 200, description: 'Gợi ý outfit thành công' })
  async recommendByContext(
    @Body() body: RecommendOutfitDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.recommendOutfits(body, request);
  }
}
