import 'package:flutter/material.dart';
import 'features/media/media_upload_page.dart';
void main() => runApp(const TempleApp());
class TempleApp extends StatelessWidget {
  const TempleApp({super.key});
  @override Widget build(BuildContext context) => MaterialApp(
    title: 'Temple Community', debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xff741526)), useMaterial3: true),
    home: const MediaUploadPage(),
  );
}
