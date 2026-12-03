import 'package:flutter/material.dart';

class DemoScreen extends StatelessWidget {
  const DemoScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: const Text('Savings overview')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Card.filled(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Emergency fund', style: theme.textTheme.titleLarge),
                    const SizedBox(height: 8),
                    Text('1,850 ETB', style: theme.textTheme.headlineMedium),
                    const SizedBox(height: 16),
                    const LinearProgressIndicator(value: 0.74),
                    const SizedBox(height: 8),
                    const Text('74% of your 2,500 ETB target'),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
