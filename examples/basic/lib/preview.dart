import 'package:flutter/material.dart';
import 'dashboard.dart';
Widget buildPreview() => MaterialApp(debugShowCheckedModeBanner: false, theme: ThemeData(colorSchemeSeed: const Color(0xff153f42)), home: const DashboardPage());