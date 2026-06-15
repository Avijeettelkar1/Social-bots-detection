"""
1D-CNN model for social bot detection.
Treats the concatenated [numerical + TF-IDF] feature vector as a
1-D sequence and applies convolutional filters to capture local patterns.
"""

import torch
import torch.nn as nn
import torch.nn.functional as F


class BotDetectorCNN(nn.Module):
    def __init__(self, input_dim: int, dropout: float = 0.4):
        super().__init__()
        # Reshape: (batch, 1, input_dim) for Conv1d
        self.conv1 = nn.Conv1d(1, 64, kernel_size=5, padding=2)
        self.bn1 = nn.BatchNorm1d(64)
        self.conv2 = nn.Conv1d(64, 128, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm1d(128)
        self.conv3 = nn.Conv1d(128, 64, kernel_size=3, padding=1)
        self.bn3 = nn.BatchNorm1d(64)

        self.pool = nn.AdaptiveAvgPool1d(32)
        self.dropout = nn.Dropout(dropout)

        self.fc1 = nn.Linear(64 * 32, 256)
        self.fc2 = nn.Linear(256, 64)
        self.out = nn.Linear(64, 1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: (batch, input_dim) → (batch, 1, input_dim)
        x = x.unsqueeze(1)
        x = F.relu(self.bn1(self.conv1(x)))
        x = F.relu(self.bn2(self.conv2(x)))
        x = F.relu(self.bn3(self.conv3(x)))
        x = self.pool(x)                        # (batch, 64, 32)
        x = x.view(x.size(0), -1)              # (batch, 64*32)
        x = self.dropout(F.relu(self.fc1(x)))
        x = self.dropout(F.relu(self.fc2(x)))
        return self.out(x)                      # (batch, 1) logits
