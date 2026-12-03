import 'package:flutter/material.dart';

class DiagnosticsPage extends StatelessWidget {
  const DiagnosticsPage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(child: Column(mainAxisSize: MainAxisSize.min, children: [
      const SizedBox(width: 100, child: Text('This long string should be truncated by the deliberately narrow example.', maxLines: 1, overflow: TextOverflow.ellipsis)),
      Semantics(onTap: () {}, child: const SizedBox(width: 24, height: 24, child: ColoredBox(color: Colors.blue))),
    ])),
  );
}
