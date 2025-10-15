// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract QuivaComics is ERC1155, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIds;
    
    struct Comic {
        uint256 tokenId;
        address creator;
        string metadataURI;
        uint256 price;
        uint256 maxSupply;
        uint256 currentSupply;
        uint256 royaltyPercentage; // in basis points (10% = 1000)
        bool isActive;
    }
    
    // Mappings
    mapping(uint256 => Comic) public comics;
    mapping(string => uint256) public comicIdToTokenId;
    mapping(uint256 => mapping(address => bool)) public hasPurchased;
    mapping(address => uint256) public creatorEarnings;
    mapping(address => bool) public approvedCreators;
    
    // Platform fee (2.5% = 250 basis points)
    uint256 public constant PLATFORM_FEE = 250;
    address public treasuryAddress;
    
    // Events
    event ComicMinted(
        uint256 indexed tokenId,
        address indexed creator,
        string comicId,
        uint256 price,
        uint256 maxSupply
    );
    
    event ComicPurchased(
        uint256 indexed tokenId,
        address indexed buyer,
        address indexed creator,
        uint256 price
    );
    
    event RoyaltyPaid(
        uint256 indexed tokenId,
        address indexed creator,
        uint256 amount
    );
    
    event CreatorWithdrawal(
        address indexed creator,
        uint256 amount
    );
    
    constructor(address _treasuryAddress, address initialOwner) ERC1155("") Ownable(initialOwner) {
        treasuryAddress = _treasuryAddress;
    }
    
    modifier onlyApprovedCreator() {
        require(
            approvedCreators[msg.sender] || owner() == msg.sender,
            "Not an approved creator"
        );
        _;
    }
    
    // Approve a creator to mint comics
    function approveCreator(address creator) external onlyOwner {
        approvedCreators[creator] = true;
    }
    
    // Revoke creator approval
    function revokeCreator(address creator) external onlyOwner {
        approvedCreators[creator] = false;
    }
    
    // Mint a new comic NFT
    function mintComic(
        string memory comicId,
        string memory metadataURI,
        uint256 price,
        uint256 maxSupply,
        uint256 royaltyPercentage
    ) external onlyApprovedCreator returns (uint256) {
        require(comicIdToTokenId[comicId] == 0, "Comic already minted");
        require(maxSupply > 0, "Max supply must be greater than 0");
        require(royaltyPercentage <= 3000, "Royalty too high"); // Max 30%
        
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        comics[newTokenId] = Comic({
            tokenId: newTokenId,
            creator: msg.sender,
            metadataURI: metadataURI,
            price: price,
            maxSupply: maxSupply,
            currentSupply: 0,
            royaltyPercentage: royaltyPercentage,
            isActive: true
        });
        
        comicIdToTokenId[comicId] = newTokenId;
        
        emit ComicMinted(newTokenId, msg.sender, comicId, price, maxSupply);
        
        return newTokenId;
    }
    
    // Purchase a comic NFT
    function purchaseComic(uint256 tokenId, uint256 amount) 
        external 
        payable 
        nonReentrant 
    {
        Comic storage comic = comics[tokenId];
        require(comic.isActive, "Comic not active");
        require(comic.currentSupply + amount <= comic.maxSupply, "Exceeds max supply");
        require(msg.value >= comic.price * amount, "Insufficient payment");
        
        // Calculate fees
        uint256 totalPrice = comic.price * amount;
        uint256 platformFee = (totalPrice * PLATFORM_FEE) / 10000;
        uint256 creatorPayment = totalPrice - platformFee;
        
        // Update supply
        comic.currentSupply += amount;
        
        // Mint NFT to buyer
        _mint(msg.sender, tokenId, amount, "");
        
        // Track purchase
        hasPurchased[tokenId][msg.sender] = true;
        
        // Distribute payments
        creatorEarnings[comic.creator] += creatorPayment;
        creatorEarnings[treasuryAddress] += platformFee;
        
        emit ComicPurchased(tokenId, msg.sender, comic.creator, totalPrice);
    }
    
    // Resale functionality
    function resellComic(
        uint256 tokenId,
        address buyer,
        uint256 amount,
        uint256 salePrice
    ) external payable nonReentrant {
        require(balanceOf(msg.sender, tokenId) >= amount, "Insufficient balance");
        require(msg.value >= salePrice, "Insufficient payment");
        
        Comic memory comic = comics[tokenId];
        
        // Calculate royalty
        uint256 royalty = (salePrice * comic.royaltyPercentage) / 10000;
        uint256 platformFee = (salePrice * PLATFORM_FEE) / 10000;
        uint256 sellerPayment = salePrice - royalty - platformFee;
        
        // Transfer NFT
        safeTransferFrom(msg.sender, buyer, tokenId, amount, "");
        
        // Distribute payments
        creatorEarnings[comic.creator] += royalty;
        creatorEarnings[treasuryAddress] += platformFee;
        payable(msg.sender).transfer(sellerPayment);
        
        emit RoyaltyPaid(tokenId, comic.creator, royalty);
    }
    
    // Creator withdraws earnings
    function withdrawEarnings() external nonReentrant {
        uint256 earnings = creatorEarnings[msg.sender];
        require(earnings > 0, "No earnings to withdraw");
        
        creatorEarnings[msg.sender] = 0;
        payable(msg.sender).transfer(earnings);
        
        emit CreatorWithdrawal(msg.sender, earnings);
    }
    
    // Get comic details
    function getComic(uint256 tokenId) 
        external 
        view 
        returns (Comic memory) 
    {
        return comics[tokenId];
    }
    
    // Update comic price (only creator)
    function updatePrice(uint256 tokenId, uint256 newPrice) external {
        require(comics[tokenId].creator == msg.sender, "Not the creator");
        comics[tokenId].price = newPrice;
    }
    
    // Override URI function to return metadata URI
    function uri(uint256 tokenId) 
        public 
        view 
        override 
        returns (string memory) 
    {
        return comics[tokenId].metadataURI;
    }
    
    // Emergency pause comic sales
    function pauseComic(uint256 tokenId) external {
        require(
            comics[tokenId].creator == msg.sender || owner() == msg.sender,
            "Unauthorized"
        );
        comics[tokenId].isActive = false;
    }
    
    // Resume comic sales
    function resumeComic(uint256 tokenId) external {
        require(
            comics[tokenId].creator == msg.sender || owner() == msg.sender,
            "Unauthorized"
        );
        comics[tokenId].isActive = true;
    }
}