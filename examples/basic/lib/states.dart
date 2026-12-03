import 'package:flutter/material.dart';

class StatePage extends StatelessWidget {
  final String status;
  final String title;
  const StatePage({super.key, required this.status, required this.title});

  @override
  Widget build(BuildContext context) {
    final (icon, label, detail) = switch (status) {
      'loading' => (Icons.hourglass_empty, 'Loading', 'Fetching synthetic data'),
      'empty' => (Icons.inbox_outlined, 'Nothing saved yet', 'Start a savings goal'),
      'error' => (Icons.error_outline, 'Unable to load', 'Retry this preview'),
      'populated' => (Icons.savings_outlined, 'ETB 2,400', 'Three savings goals'),
      _ => throw ArgumentError('Unknown synthetic state'),
    };
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Icon(icon, size: 56),
            const SizedBox(height: 20),
            Text(label, style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 8),
            Text(detail, textAlign: TextAlign.center),
          ]),
        ),
      ),
    );
  }
}
