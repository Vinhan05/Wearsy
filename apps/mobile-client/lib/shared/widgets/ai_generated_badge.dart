import 'package:flutter/material.dart';
import '../../core/theme/app_fonts.dart';

/// Nhãn nhận biết nội dung/ảnh do AI tạo hoặc phối hợp (tuân thủ Luật AI 134/2025/QH15).
class AiGeneratedBadge extends StatelessWidget {
  final bool isEnglish;
  final bool compact;

  const AiGeneratedBadge({
    super.key,
    required this.isEnglish,
    this.compact = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: compact ? 8 : 10,
        vertical: compact ? 3 : 4,
      ),
      decoration: BoxDecoration(
        color: const Color(0xFFEEF2FF),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(
          color: const Color(0xFFC7D2FE),
          width: 1,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            Icons.auto_awesome_rounded,
            size: compact ? 11 : 12,
            color: const Color(0xFF4F46E5),
          ),
          const SizedBox(width: 4),
          Text(
            isEnglish ? 'AI Generated' : 'Ảnh AI',
            style: AppFonts.inter(
              fontSize: compact ? 10 : 11,
              fontWeight: FontWeight.w600,
              color: const Color(0xFF4338CA),
            ),
          ),
        ],
      ),
    );
  }
}
